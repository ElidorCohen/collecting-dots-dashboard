import { NextResponse } from 'next/server'
import { denyAccess } from '@/lib/access'

/**
 * GET /api/validate-email - Whether the signed-in user's email is approved for the dashboard
 */
export async function GET() {
  const denied = await denyAccess()
  if (denied) return denied

  return NextResponse.json({ authorized: true })
}
