'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

interface SocialCaptionCardProps {
  caption: string
}

export function SocialCaptionCard({
  caption,
}: SocialCaptionCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(caption)
      setCopied(true)
      toast.success('Social caption copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  return (
    <Card className="border-[#1a1a1a] bg-[#111111] h-full flex flex-col animate-fade-in-up animation-delay-300">
      <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
        <div>
          <h3 className="font-bold text-white text-lg">Social Caption</h3>
          <p className="text-xs text-[#888888] mt-1">Instagram / X ready</p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={handleCopy}
          className="text-[#888888] hover:text-[#00E5FF]"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <p className="text-[#cccccc] text-sm leading-relaxed whitespace-pre-wrap">
          {caption}
        </p>
        <p className="text-xs text-[#666666] mt-4">
          {caption.length} characters
        </p>
      </CardContent>
    </Card>
  )
}
