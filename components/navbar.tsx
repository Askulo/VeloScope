'use client'

import Link from 'next/link'

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1a1a1a] bg-black/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="text-xl font-bold bg-gradient-to-r from-[#FF4D00] to-[#FF7A3D] bg-clip-text text-transparent">
            RaceStory AI
          </div>
        </Link>
        
        <div className="text-xs font-medium text-[#888888]">
          Powered by Veloscope
        </div>
      </div>
    </nav>
  )
}
