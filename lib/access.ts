import { currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export type Access = 'allowed' | 'signed-out' | 'not-approved'

/**
 * The approved emails, from the ALLOWED_EMAILS environment variable (separated by commas).
 * When it is missing or empty nobody is approved, so a lost setting closes the dashboard instead of opening it.
 */
function approvedEmails(): Set<string> {
  return new Set((process.env.ALLOWED_EMAILS ?? '').split(/[\s,;]+/).map(email => email.toLowerCase()).filter(Boolean))
}

/**
 * Whether the person making this request may use the dashboard. Being signed in is not enough:
 * their verified primary email has to be on the approved list.
 */
export async function getAccess(): Promise<Access> {
  const user = await currentUser()
  if (!user) return 'signed-out'

  const email = user.primaryEmailAddress
  if (email?.verification?.status !== 'verified') return 'not-approved'

  return approvedEmails().has(email.emailAddress.toLowerCase()) ? 'allowed' : 'not-approved'
}

/**
 * The first line of every API handler: a response to send back when the request may not go on, or null.
 * Checked in the handler itself because a check in middleware alone can be bypassed.
 */
export async function denyAccess(): Promise<NextResponse | null> {
  let access: Access
  try {
    access = await getAccess()
  } catch (error) {
    console.error('Error checking dashboard access:', error)
    return NextResponse.json({ error: "Couldn't check your access. Please try again in a minute." }, { status: 503 })
  }

  if (access === 'signed-out') {
    return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 })
  }
  if (access === 'not-approved') {
    return NextResponse.json({ error: 'Your email address is not approved for this dashboard.' }, { status: 403 })
  }
  return null
}
