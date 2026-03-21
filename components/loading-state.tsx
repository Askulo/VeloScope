'use client'

import { useState, useEffect } from 'react'
import { Spinner } from '@/components/ui/spinner'

const loadingMessages = [
  'Analysing your race...',
  'Crafting your story...',
  'Building your narrative...',
  'Almost there...',
]

export function LoadingState() {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length)
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <Spinner className="h-8 w-8 text-[#FF4D00] mb-4" />
      <p className="text-[#888888] text-lg animate-pulse">
        {loadingMessages[messageIndex]}
      </p>
    </div>
  )
}
