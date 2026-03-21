import { Navbar } from '@/components/navbar'
import { RaceStoryForm } from '@/components/race-story-form'

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#0a0a0a] pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="flex flex-col items-center justify-center text-center mb-12 animate-fade-in">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 text-balance">
              Your race.
              <br />
              <span className="bg-gradient-to-r from-[#FF4D00] to-[#FF7A3D] bg-clip-text text-transparent">
                Your story.
              </span>
              <br />
              Generated in seconds.
            </h1>
            <p className="text-lg md:text-xl text-[#888888] max-w-2xl mb-8">
              Powered by AI. Built for athletes. Share your race story across all platforms instantly.
            </p>
          </div>

          {/* Form Container */}
          <div className="flex justify-center mb-16">
            <RaceStoryForm />
          </div>

          {/* Feature Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#111111] border border-[#1a1a1a]">
              <div className="w-2 h-2 rounded-full bg-[#00E5FF]"></div>
              <span className="text-sm text-[#888888]">LinkedIn Caption Ready</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#111111] border border-[#1a1a1a]">
              <div className="w-2 h-2 rounded-full bg-[#FF4D00]"></div>
              <span className="text-sm text-[#888888]">Shareable Story Card</span>
            </div>
            <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#111111] border border-[#1a1a1a]">
              <div className="w-2 h-2 rounded-full bg-[#00C851]"></div>
              <span className="text-sm text-[#888888]">Personalised Narrative</span>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
