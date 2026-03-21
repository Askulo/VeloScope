import Groq from 'groq-sdk'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { error: 'GROQ_API_KEY is missing from .env.local' },
      { status: 500 }
    )
  }

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

  try {
    const { name, event, sport, finishTime, highlight, sponsor } =
      await req.json()

    if (!name || !event || !finishTime) {
      return NextResponse.json(
        { error: 'Missing required fields: name, event, finishTime' },
        { status: 400 }
      )
    }

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' }, // force JSON mode
      messages: [
        {
          role: 'system',
          content: 'You are a sports storytelling AI for Veloscope. You must respond with a valid JSON object only. No markdown, no extra text.',
        },
        {
          role: 'user',
          content: `Generate 4 pieces of content for this athlete:

Name: ${name}
Event: ${event}
Sport: ${sport}
Finish time: ${finishTime}
Highlight: ${highlight || 'None'}
Sponsor: ${sponsor || 'None'}

Respond with ONLY this JSON object:
{
  "narrative": "3-4 sentence cinematic race story in third person",
  "linkedin": "Professional LinkedIn post under 700 chars no hashtags",
  "badge": "One powerful motivational line max 12 words",
  "instagram": "Short punchy caption ending with hashtags including #veloscope"
}`,
        },
      ],
    })

    const raw = completion.choices[0].message.content || ''

    // Log raw response to terminal for debugging
    console.log('=== RAW GROQ RESPONSE ===')
    console.log(raw)
    console.log('=== END RAW ===')

    // Strip any markdown fences just in case
    const cleaned = raw
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()

    const parsed = JSON.parse(cleaned)

    return NextResponse.json(parsed)
  } catch (err: any) {
    console.error('=== GENERATION ERROR ===')
    console.error('Message:', err?.message)

    return NextResponse.json(
      { error: err?.message || 'Failed to generate story' },
      { status: 500 }
    )
  }
}