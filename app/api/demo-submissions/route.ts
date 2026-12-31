import { NextResponse } from 'next/server'
import { denyAccess } from '@/lib/access'
import { redis, CACHE_KEYS } from '@/lib/redis'

export type DemoSubmission = {
  id: string
  submitted_at: string
  artist_name: string
  full_name: string
  email: string
  tracks: string[]
  delivered: boolean
  folder_url?: string
}

// The latest demo submissions, newest first. The website records them; the files live in
// demos@'s Drive and the conversation with the artist in its inbox.
export async function GET() {
  const denied = await denyAccess()
  if (denied) return denied

  try {
    const submissions = await redis.lrange<DemoSubmission>(CACHE_KEYS.DEMO_SUBMISSIONS, 0, 199)
    return NextResponse.json({ submissions })
  } catch (error) {
    console.error('Error loading demo submissions:', error)
    return NextResponse.json({ error: 'Failed to load submissions' }, { status: 500 })
  }
}
