import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Your Race Story Results - RaceStory AI',
  description: 'Your personalized race story has been generated. Share across all platforms instantly.',
}

export default function ResultsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-[#888888] text-sm">Loading...</div>
      </div>
    }>
      {children}
    </Suspense>
  )
}
