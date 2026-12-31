import { NextRequest, NextResponse } from 'next/server'
import { denyAccess } from '@/lib/access'
import {
  getDemoSubmissionEnabled,
  setDemoSubmissionEnabled,
} from '@/lib/services/settings-service'

export async function GET() {
  const denied = await denyAccess()
  if (denied) return denied

  try {
    const enabled = await getDemoSubmissionEnabled()
    return NextResponse.json({ enabled })
  } catch (error) {
    console.error('Error fetching demo submission setting:', error)
    return NextResponse.json({ error: 'Failed to fetch setting' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  const denied = await denyAccess()
  if (denied) return denied

  try {
    const body = await request.json()
    if (typeof body?.enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid payload. "enabled" must be a boolean.' },
        { status: 400 }
      )
    }

    const enabled = await setDemoSubmissionEnabled(body.enabled)
    return NextResponse.json({ enabled })
  } catch (error) {
    console.error('Error updating demo submission setting:', error)
    return NextResponse.json({ error: 'Failed to update setting' }, { status: 500 })
  }
}
