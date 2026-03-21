'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

interface RaceNarrativeCardProps {
  narrative: string
}

export function RaceNarrativeCard({
  narrative,
}: RaceNarrativeCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(narrative)
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  return (
    <Card className="border-[#1a1a1a] bg-[#111111] h-full flex flex-col animate-fade-in-up">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div>
          <h3 className="font-bold text-white text-lg">Race Narrative</h3>
          <p className="text-xs text-[#888888] mt-1">Your story</p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleCopy}
          className="text-[#888888] hover:text-[#FF4D00]"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <p className="text-[#cccccc] text-sm leading-relaxed whitespace-pre-wrap">
          {narrative}
        </p>
      </CardContent>
    </Card>
  )
}
