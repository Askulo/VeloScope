'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Download, Loader2, Wand2, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'

interface TextSet {
  id: number
  text: string
  fontSize: number
  fontWeight: number
  color: string
  opacity: number
  top: number
  left: number
  rotation: number
  letterSpacing: number
}

interface PerformanceBadgeProps {
  badge: string
  athleteName: string
  eventName?: string
  finishTime?: string
  sportType?: string
}

const sportEmoji: Record<string, string> = {
  running: '🏃',
  cycling: '🚴',
  triathlon: '🏊',
  swimming: '🏊',
  hiking: '🥾',
}

export function PerformanceBadge({
  badge,
  athleteName,
  eventName,
  finishTime,
  sportType = 'running',
}: PerformanceBadgeProps) {
  const [copied, setCopied] = useState(false)
  const [photo, setPhoto] = useState<string | null>(null)
  const [removedBgUrl, setRemovedBgUrl] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState('')
  const [isSetupDone, setIsSetupDone] = useState(false)
  const [textSets, setTextSets] = useState<TextSet[]>([])
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('raceStoryData')
      if (stored) {
        const { photo: storedPhoto, results } = JSON.parse(stored)
        if (storedPhoto) {
          setPhoto(storedPhoto)
          processImage(storedPhoto)
        }
        if (results?.badge) {
          setTextSets([{
            id: 1,
            text: results.badge,
            fontSize: 60,
            fontWeight: 800,
            color: '#FF4D00',
            opacity: 1,
            top: 0,
            left: 0,
            rotation: 0,
            letterSpacing: 2,
          }])
        }
      }
    } catch {}
  }, [])

  const processImage = async (imageUrl: string) => {
    setIsProcessing(true)
    setRemovedBgUrl(null)

    try {
      setProcessingStep('Loading AI model...')

      // Convert base64/dataURL to a Blob first — imgly works best with Blob
      let inputBlob: Blob
      if (imageUrl.startsWith('data:')) {
        const res = await fetch(imageUrl)
        inputBlob = await res.blob()
      } else {
        const res = await fetch(imageUrl)
        inputBlob = await res.blob()
      }

      setProcessingStep('Removing background...')

      const { removeBackground } = await import('@imgly/background-removal')

      const resultBlob = await removeBackground(inputBlob, {
        publicPath: `https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/`,
        debug: false,
        model: 'isnet',
        output: {
          format: 'image/png',
          quality: 1,
        },
      })

      const url = URL.createObjectURL(resultBlob)
      setRemovedBgUrl(url)
      setIsSetupDone(true)
      setProcessingStep('')
      toast.success('Background removed! Text will appear behind you.')
    } catch (err: any) {
      console.error('Background removal error:', err)
      console.error('Error message:', err?.message)

      // Fall back gracefully — still show the editor without bg removal
      setIsSetupDone(true)
      setProcessingStep('')
      toast.error(`Background removal failed: ${err?.message?.slice(0, 60) || 'unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePhotoUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return toast.error('Please upload an image')
    if (file.size > 8 * 1024 * 1024) return toast.error('Image must be under 8MB')
    const reader = new FileReader()
    reader.onload = async (e) => {
      const url = e.target?.result as string
      setPhoto(url)
      setRemovedBgUrl(null)
      setIsSetupDone(false)
      await processImage(url)
    }
    reader.readAsDataURL(file)
  }

  const addTextSet = () => {
    const newId = Math.max(...textSets.map(t => t.id), 0) + 1
    setTextSets(prev => [...prev, {
      id: newId,
      text: athleteName || 'Edit me',
      fontSize: 80,
      fontWeight: 800,
      color: '#ffffff',
      opacity: 1,
      top: 0,
      left: 0,
      rotation: 0,
      letterSpacing: 0,
    }])
    setExpandedId(newId)
  }

  const updateTextSet = (id: number, field: keyof TextSet, value: any) => {
    setTextSets(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t))
  }

  const removeTextSet = (id: number) => {
    setTextSets(prev => prev.filter(t => t.id !== id))
    if (expandedId === id) setExpandedId(null)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(badge)
      setCopied(true)
      toast.success('Badge text copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  const handleDownload = () => {
    if (!canvasRef.current || !photo) return toast.error('Upload a photo first')
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const bgImg = new window.Image()
    bgImg.crossOrigin = 'anonymous'
    bgImg.onload = () => {
      canvas.width = bgImg.width
      canvas.height = bgImg.height

      // 1. Draw background photo
      ctx.drawImage(bgImg, 0, 0)

      // 2. Dark gradient overlay
      const grad = ctx.createLinearGradient(0, canvas.height * 0.5, 0, canvas.height)
      grad.addColorStop(0, 'rgba(0,0,0,0)')
      grad.addColorStop(1, 'rgba(0,0,0,0.85)')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // 3. Draw text BEHIND subject
      textSets.forEach(ts => {
        ctx.save()
        const x = canvas.width * (ts.left + 50) / 100
        const y = canvas.height * (50 - ts.top) / 100
        ctx.translate(x, y)
        ctx.rotate((ts.rotation * Math.PI) / 180)
        ctx.font = `${ts.fontWeight} ${ts.fontSize * 3}px sans-serif`
        ctx.fillStyle = ts.color
        ctx.globalAlpha = ts.opacity
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(ts.text, 0, 0)
        ctx.restore()
      })

      // 4. Draw subject cutout ON TOP
      const drawFinal = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
        ctx.globalAlpha = 0.7
        ctx.font = `600 28px sans-serif`
        ctx.fillStyle = '#FF4D00'
        ctx.textAlign = 'right'
        ctx.fillText('VELOSCOPE', canvas.width - 30, canvas.height - 30)
        ctx.globalAlpha = 1
        const link = document.createElement('a')
        link.download = `${athleteName}-race-badge.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
        toast.success('Badge downloaded!')
      }

      if (removedBgUrl) {
        const fgImg = new window.Image()
        fgImg.onload = () => {
          ctx.globalAlpha = 1
          ctx.drawImage(fgImg, 0, 0, canvas.width, canvas.height)
          drawFinal(ctx, canvas)
        }
        fgImg.src = removedBgUrl
      } else {
        drawFinal(ctx, canvas)
      }
    }
    bgImg.src = photo
  }

  return (
    <Card className="border-[#1a1a1a] bg-[#111111] h-full flex flex-col animate-fade-in-up animation-delay-200">
      <CardContent className="p-6 flex flex-col h-full gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white">Performance Badge</h3>
          <Button size="sm" variant="ghost" onClick={handleCopy} className="text-[#888888] hover:text-[#FF4D00]">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>

        <canvas ref={canvasRef} className="hidden" />

        {/* Badge Preview */}
        <div
          className="relative rounded-xl overflow-hidden min-h-55 flex flex-col"
          style={{ background: photo ? 'transparent' : 'linear-gradient(135deg,#FF4D00,#1a1a2e)' }}
        >
          {photo && (
            <img src={photo} alt="Race" className="absolute inset-0 w-full h-full object-cover" />
          )}
          {photo && (
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.1) 100%)' }}
            />
          )}

          {/* Text layers BEHIND subject */}
          {isSetupDone && textSets.map(ts => (
            <div
              key={ts.id}
              className="absolute pointer-events-none"
              style={{
                top: `${50 - ts.top}%`,
                left: `${ts.left + 50}%`,
                transform: `translate(-50%,-50%) rotate(${ts.rotation}deg)`,
                fontSize: `${ts.fontSize}px`,
                fontWeight: ts.fontWeight,
                color: ts.color,
                opacity: ts.opacity,
                letterSpacing: `${ts.letterSpacing}px`,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                zIndex: 5,
              }}
            >
              {ts.text}
            </div>
          ))}

          {/* Subject cutout ON TOP */}
          {removedBgUrl && (
            <img
              src={removedBgUrl}
              alt="Subject"
              className="absolute inset-0 w-full h-full object-contain"
              style={{ zIndex: 10 }}
            />
          )}

          {/* Processing overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-20 gap-2">
              <Loader2 className="h-8 w-8 text-[#FF4D00] animate-spin" />
              <p className="text-white text-sm font-medium">{processingStep || 'Processing...'}</p>
              <p className="text-[#888888] text-xs">First time takes ~15 seconds</p>
            </div>
          )}

          {/* Default badge (no photo) */}
          {!photo && !isProcessing && (
            <div className="relative z-10 flex flex-col h-full p-6 justify-between min-h-55">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{sportEmoji[sportType] || '🏅'}</span>
                {eventName && (
                  <span className="text-xs text-white/70 uppercase tracking-wider text-right max-w-[60%]">
                    {eventName}
                  </span>
                )}
              </div>
              <div>
                <p className="text-white font-bold text-xl">{athleteName}</p>
                {finishTime && <p className="text-[#FF8C66] font-mono text-2xl font-bold">{finishTime}</p>}
              </div>
              <p className="text-white/80 text-sm italic">"{badge}"</p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FF4D00]" />
                <span className="text-white/50 text-xs tracking-widest uppercase">Veloscope</span>
              </div>
            </div>
          )}

          {photo && !isProcessing && (
            <div className="relative z-20 flex flex-col justify-end p-4 min-h-55">
              <div className="flex items-center gap-1.5 mt-auto">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FF4D00]" />
                <span className="text-white/60 text-xs tracking-widest uppercase">Veloscope</span>
              </div>
            </div>
          )}
        </div>

        {/* Upload button */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 border-[#333] text-[#888] hover:text-white hover:border-[#FF4D00]"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
          >
            <Wand2 className="h-4 w-4 mr-2 text-[#FF4D00]" />
            {photo ? 'Change Photo' : 'Upload Photo for Text-Behind Effect'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePhotoUpload(f) }}
          />
        </div>

        {/* Text Sets Editor */}
        {isSetupDone && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#888888] uppercase tracking-wider">Text layers</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={addTextSet}
                className="text-[#FF4D00] hover:text-white text-xs h-7 px-2"
              >
                <Plus className="h-3 w-3 mr-1" /> Add Text
              </Button>
            </div>
            {textSets.map(ts => (
              <div key={ts.id} className="border border-[#1a1a1a] rounded-lg overflow-hidden">
                <div
                  className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-[#1a1a1a]"
                  onClick={() => setExpandedId(expandedId === ts.id ? null : ts.id)}
                >
                  <span className="text-sm text-white truncate max-w-40">{ts.text}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); removeTextSet(ts.id) }}
                      className="text-[#666] hover:text-red-500 p-1"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                    {expandedId === ts.id
                      ? <ChevronUp className="h-3 w-3 text-[#666]" />
                      : <ChevronDown className="h-3 w-3 text-[#666]" />}
                  </div>
                </div>
                {expandedId === ts.id && (
                  <div className="px-3 pb-3 space-y-3 border-t border-[#1a1a1a] pt-3">
                    <div>
                      <label className="text-xs text-[#888888] block mb-1">Text</label>
                      <input
                        type="text"
                        value={ts.text}
                        onChange={(e) => updateTextSet(ts.id, 'text', e.target.value)}
                        className="w-full bg-[#0a0a0a] border border-[#333] rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-[#FF4D00]"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Color</label>
                        <input
                          type="color" value={ts.color}
                          onChange={(e) => updateTextSet(ts.id, 'color', e.target.value)}
                          className="w-full h-8 bg-[#0a0a0a] border border-[#333] rounded cursor-pointer"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Size: {ts.fontSize}px</label>
                        <input type="range" min={10} max={300} step={5} value={ts.fontSize}
                          onChange={(e) => updateTextSet(ts.id, 'fontSize', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Weight: {ts.fontWeight}</label>
                        <input type="range" min={100} max={900} step={100} value={ts.fontWeight}
                          onChange={(e) => updateTextSet(ts.id, 'fontWeight', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Opacity: {Math.round(ts.opacity * 100)}%</label>
                        <input type="range" min={0} max={1} step={0.05} value={ts.opacity}
                          onChange={(e) => updateTextSet(ts.id, 'opacity', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">X: {ts.left}</label>
                        <input type="range" min={-200} max={200} step={1} value={ts.left}
                          onChange={(e) => updateTextSet(ts.id, 'left', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Y: {ts.top}</label>
                        <input type="range" min={-100} max={100} step={1} value={ts.top}
                          onChange={(e) => updateTextSet(ts.id, 'top', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Rotate: {ts.rotation}°</label>
                        <input type="range" min={-180} max={180} step={1} value={ts.rotation}
                          onChange={(e) => updateTextSet(ts.id, 'rotation', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs text-[#888888] block mb-1">Spacing: {ts.letterSpacing}</label>
                        <input type="range" min={-10} max={50} step={1} value={ts.letterSpacing}
                          onChange={(e) => updateTextSet(ts.id, 'letterSpacing', Number(e.target.value))}
                          className="w-full accent-[#FF4D00]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={handleDownload}
          disabled={!photo || isProcessing}
          className="w-full border-[#1a1a1a] text-[#888888] hover:text-[#FF4D00] hover:border-[#FF4D00] disabled:opacity-40"
        >
          <Download className="h-4 w-4 mr-2" />
          {isProcessing ? 'Processing...' : 'Download Badge'}
        </Button>
      </CardContent>
    </Card>
  )
}