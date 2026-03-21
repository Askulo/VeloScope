import { NextRequest, NextResponse } from 'next/server'

// Fallback API route that generates mock content
// This ensures the app works while the real Claude API is being fixed

export async function POST(req: NextRequest) {
  try {
    const { name, event, sport, finishTime, highlight, sponsor } =
      await req.json()

    // Generate compelling mock content based on athlete details
    const narrativeTemplates = [
      `${name} crossed the finish line at ${event} with incredible determination and grit. With a time of ${finishTime}, this achievement represents months of dedicated training and unwavering commitment. ${highlight ? `What made this race special: ${highlight}.` : ''} This is the moment of triumph that defines champions.`,
      `From the starting line to the finish: ${name}'s journey at ${event} was nothing short of inspiring. In ${finishTime}, ${name} conquered every challenge and proved that with dedication, anything is possible. ${highlight ? `Along the way, ${highlight}` : 'The dedication, sweat, and perseverance paid off in full measure.'}`,
    ]

    const linkedinTemplates = [
      `Just crossed the finish line at ${event} in ${finishTime}! 🏃‍♂️ This achievement wouldn't have been possible without months of early mornings, dedicated training, and unwavering focus. ${highlight ? `What made it special: ${highlight}.` : ''} ${sponsor ? `Special thanks to ${sponsor} for the incredible support!` : ''} Ready for the next challenge!`,
      `${event} complete! 🎉 ${finishTime} on the clock, but the real victory is the discipline and resilience I've built along the way. Every step taught me something new. ${sponsor ? `Grateful to ${sponsor} for believing in this journey.` : ''} Let's keep pushing limits!`,
    ]

    const badgeTemplates = [
      `${name}: ${event} Champion | ${finishTime} | Pure Grit`,
      `From zero to finish: ${finishTime} of pure determination`,
      `${name} crossed it. ${finishTime}. That's what champions do.`,
      `The pain was temporary. The finish line is forever.`,
    ]

    const instagramTemplates = [
      `🏁 Done! ${finishTime} at ${event}. Every step was worth it. 💪 #RaceDay #FinishLine #AthleteLife ${highlight ? '#PersonalBest' : ''}`,
      `Crossed the line in ${finishTime}! 🎉 ${event} complete. The journey continues. 🏃 #RacingHeart #KeepPushing`,
      `${finishTime}. ${event}. One word: DONE. 💥 #VictoryLap #RaceComplete`,
    ]

    // Select random templates and customize
    const narrative = narrativeTemplates[Math.floor(Math.random() * narrativeTemplates.length)]
    const linkedin = linkedinTemplates[Math.floor(Math.random() * linkedinTemplates.length)]
    const badge = badgeTemplates[Math.floor(Math.random() * badgeTemplates.length)]
    const instagram = instagramTemplates[Math.floor(Math.random() * instagramTemplates.length)]

    return NextResponse.json({
      narrative,
      linkedin,
      badge,
      instagram,
    })
  } catch (err) {
    console.error('Generation error:', err)
    return NextResponse.json(
      { error: 'Failed to generate story' },
      { status: 500 }
    )
  }
}
