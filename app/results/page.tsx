'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Navbar } from '@/components/navbar'
import { LoadingState } from '@/components/loading-state'
import { RaceNarrativeCard } from '@/components/results/race-narrative-card'
import { LinkedInCaptionCard } from '@/components/results/linkedin-caption-card'
import { PerformanceBadge } from '@/components/results/performance-badge'
import { SocialCaptionCard } from '@/components/results/social-caption-card'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'

interface GeneratedResults {
  narrative: string
  linkedin: string
  badge: string
  instagram: string
}

export default function ResultsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isInvalid, setIsInvalid] = useState(false)
  const [results, setResults] = useState<GeneratedResults | null>(null)

  const athleteName = searchParams.get('athleteName') || ''
  const eventName = searchParams.get('eventName') || ''
  const sportType = searchParams.get('sportType') || 'running'
  const finishTime = searchParams.get('finishTime') || ''

  useEffect(() => {
    // Wait for params to hydrate before validating
    if (!athleteName || !eventName || !finishTime) {
      setIsInvalid(true)
      setIsLoading(false)
      return
    }

    try {
      const stored = sessionStorage.getItem('raceStoryData')
      if (stored) {
        const { results: storedResults } = JSON.parse(stored)
        setResults(storedResults)
      }
    } catch (err) {
      console.error('Failed to read session data:', err)
    }

    const timer = setTimeout(() => setIsLoading(false), 800)
    return () => clearTimeout(timer)
  }, [athleteName, eventName, finishTime])

  const handleGenerateAnother = () => {
    sessionStorage.removeItem('raceStoryData')
    router.push('/')
  }

  if (isInvalid) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-[#0a0a0a] pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center py-20">
              <h1 className="text-3xl font-bold text-white mb-4">Invalid Request</h1>
              <p className="text-[#888888] mb-8">Please provide all required race information.</p>
              <Button
                onClick={() => router.push('/')}
                className="bg-[#FF4D00] text-black hover:bg-[#FF6B2D]"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#0a0a0a] pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
              Your Story is Ready, {athleteName}
            </h1>
            <p className="text-[#888888] text-lg">
              4 ways to share your race achievement
            </p>
          </div>

          {isLoading ? (
            <LoadingState />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <RaceNarrativeCard narrative={results?.narrative || ''} />
                <LinkedInCaptionCard caption={results?.linkedin || ''} />
                <PerformanceBadge
                  badge={results?.badge || ''}
                  athleteName={athleteName}
                  eventName={eventName}
                  finishTime={finishTime}
                  sportType={sportType}
                />
                <SocialCaptionCard caption={results?.instagram || ''} />
              </div>

              <div className="text-center">
                <Button
                  onClick={handleGenerateAnother}
                  variant="outline"
                  className="border-[#1a1a1a] text-[#FF4D00] hover:bg-[#111111]"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Generate Another Story
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  )
}
