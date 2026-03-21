'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Upload, X, ImageIcon } from 'lucide-react'
import type { RaceFormData } from '@/lib/types'

const sportOptions = [
  { value: 'running', label: 'Running' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'triathlon', label: 'Triathlon' },
  { value: 'swimming', label: 'Swimming' },
  { value: 'hiking', label: 'Hiking' },
]

export function RaceStoryForm() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState<RaceFormData>({
    athleteName: '',
    eventName: '',
    sportType: 'running',
    finishTime: '',
    funFact: '',
    sponsor: '',
  })

  const handlePhotoChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5MB')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      setPhotoPreview(e.target?.result as string)
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handlePhotoChange(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.athleteName || !formData.eventName || !formData.finishTime) {
      setError('Please fill in all required fields')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.athleteName,
          event: formData.eventName,
          sport: formData.sportType,
          finishTime: formData.finishTime,
          highlight: formData.funFact,
          sponsor: formData.sponsor,
        }),
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || 'Failed to generate content')
      }

      const results = await response.json()

      sessionStorage.setItem(
        'raceStoryData',
        JSON.stringify({ formData, results, photo: photoPreview })
      )

      const params = new URLSearchParams({
        athleteName: formData.athleteName,
        eventName: formData.eventName,
        sportType: formData.sportType,
        finishTime: formData.finishTime,
      })

      router.push(`/results?${params.toString()}`)
    } catch (err) {
      console.error('Error generating story:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate your story. Please try again.'
      )
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof RaceFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="w-full max-w-md mx-auto border-[#1a1a1a] bg-[#111111] shadow-xl">
      <CardHeader>
        <h2 className="text-2xl font-bold text-white">Tell Your Story</h2>
        <p className="text-sm text-[#888888] mt-1">Fill in your race details</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Photo Upload */}
          <FieldGroup>
            <FieldLabel>Race Photo (Optional)</FieldLabel>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              className={`
                relative cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200
                ${isDragging
                  ? 'border-[#FF4D00] bg-[#FF4D00]/10'
                  : 'border-[#333333] hover:border-[#FF4D00] hover:bg-[#FF4D00]/5'
                }
                ${photoPreview ? 'p-0 overflow-hidden' : 'p-6'}
              `}
            >
              {photoPreview ? (
                <div className="relative">
                  <img
                    src={photoPreview}
                    alt="Race photo preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                    <p className="text-white text-sm font-medium">Click to change</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setPhotoPreview(null) }}
                    className="absolute top-2 right-2 bg-black/70 hover:bg-black rounded-full p-1 transition-colors"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-10 h-10 rounded-full bg-[#1a1a1a] flex items-center justify-center">
                    <Upload className="h-5 w-5 text-[#FF4D00]" />
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">
                      Drop your race photo here
                    </p>
                    <p className="text-xs text-[#666666] mt-0.5">
                      or click to browse · JPG, PNG · max 5MB
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <ImageIcon className="h-3 w-3 text-[#FF4D00]" />
                    <span className="text-xs text-[#FF4D00]">
                      Appears on your performance badge
                    </span>
                  </div>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handlePhotoChange(file)
              }}
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="athleteName">Athlete Name *</FieldLabel>
            <Input
              id="athleteName"
              placeholder="Your name"
              value={formData.athleteName}
              onChange={(e) => handleInputChange('athleteName', e.target.value)}
              className="bg-[#0a0a0a] border-[#1a1a1a] text-white placeholder-[#666666]"
              required
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="eventName">Event Name *</FieldLabel>
            <Input
              id="eventName"
              placeholder="e.g., Boston Marathon 2024"
              value={formData.eventName}
              onChange={(e) => handleInputChange('eventName', e.target.value)}
              className="bg-[#0a0a0a] border-[#1a1a1a] text-white placeholder-[#666666]"
              required
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="sportType">Sport Type *</FieldLabel>
            <Select
              value={formData.sportType}
              onValueChange={(value) => handleInputChange('sportType', value)}
            >
              <SelectTrigger className="bg-[#0a0a0a] border-[#1a1a1a] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#111111] border-[#1a1a1a]">
                {sportOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="text-white">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="finishTime">Finish Time *</FieldLabel>
            <Input
              id="finishTime"
              placeholder="e.g., 3:45:22"
              value={formData.finishTime}
              onChange={(e) => handleInputChange('finishTime', e.target.value)}
              className="bg-[#0a0a0a] border-[#1a1a1a] text-white placeholder-[#666666]"
              required
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="funFact">Fun Fact (Optional)</FieldLabel>
            <Input
              id="funFact"
              placeholder="Something interesting about your race"
              value={formData.funFact}
              onChange={(e) => handleInputChange('funFact', e.target.value)}
              className="bg-[#0a0a0a] border-[#1a1a1a] text-white placeholder-[#666666]"
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel htmlFor="sponsor">Sponsor (Optional)</FieldLabel>
            <Input
              id="sponsor"
              placeholder="e.g., Veloscope, Nike, Garmin"
              value={formData.sponsor}
              onChange={(e) => handleInputChange('sponsor', e.target.value)}
              className="bg-[#0a0a0a] border-[#1a1a1a] text-white placeholder-[#666666]"
            />
          </FieldGroup>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#FF4D00] text-black hover:bg-[#FF6B2D] font-semibold h-10 mt-6"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Generating your story...
              </div>
            ) : (
              'Generate My Story →'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
