"use client"

import { useCallback, useEffect, useState } from 'react'
import { DashboardLayout } from '../components/dashboard-layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Inbox, Loader2, Mail } from 'lucide-react'
import type { DemoSubmission } from '../api/demo-submissions/route'

const DEMOS_INBOX = 'demos@collectingdots.com'
const LAST_SEEN_KEY = 'demo-submissions:last-seen'

// Opens the artist's conversation in the demos inbox
const gmailLink = (email: string) =>
  `https://mail.google.com/mail/?authuser=${encodeURIComponent(DEMOS_INBOX)}#search/${encodeURIComponent(`from:${email}`)}`

function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<DemoSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  // Submissions newer than the previous visit are marked as new
  const [lastSeen, setLastSeen] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setLoadError(null)
      const response = await fetch('/api/demo-submissions')
      const data = await response.json()
      if (!response.ok) throw new Error(data?.error || 'Failed to load submissions')
      setSubmissions(data.submissions)
      setLastSeen(localStorage.getItem(LAST_SEEN_KEY))
      if (data.submissions[0]) localStorage.setItem(LAST_SEEN_KEY, data.submissions[0].submitted_at)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load submissions')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl text-foreground sm:text-4xl">Submissions</h1>
          <p className="text-muted-foreground mt-1">
            New demos sent from the website. Listen and reply in the{' '}
            <a href={`https://mail.google.com/mail/?authuser=${encodeURIComponent(DEMOS_INBOX)}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
              {DEMOS_INBOX}
            </a>{' '}
            inbox.
          </p>
        </div>

        {loading && (
          <Card>
            <CardContent className="p-8 text-center sm:p-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Loading submissions...</p>
            </CardContent>
          </Card>
        )}

        {!loading && loadError && (
          <Card>
            <CardContent className="p-8 text-center sm:p-12">
              <Inbox className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <h2 className="mb-2 text-xl font-semibold text-foreground">Submissions could not be loaded</h2>
              <p className="text-muted-foreground mb-4">{loadError}</p>
              <Button onClick={load}>Try again</Button>
            </CardContent>
          </Card>
        )}

        {!loading && !loadError && submissions.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center sm:p-12">
              <Inbox className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <h2 className="mb-2 text-xl font-semibold text-foreground">No submissions yet</h2>
              <p className="text-muted-foreground">New demos from the website will show up here.</p>
            </CardContent>
          </Card>
        )}

        {!loading && !loadError && submissions.length > 0 && (
          <div className="space-y-3">
            {submissions.map(submission => {
              const isNew = lastSeen !== null && submission.submitted_at > lastSeen
              return (
                <Card key={`${submission.id}-${submission.submitted_at}`} className="p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="flex items-center gap-2 break-words text-lg font-semibold leading-snug text-foreground">
                        {isNew && <span className="h-2 w-2 shrink-0 rounded-full bg-positive" aria-label="New" />}
                        {submission.artist_name}
                      </h3>
                      <p className="mt-1 break-words text-sm text-foreground">
                        {submission.tracks.length === 1 ? submission.tracks[0] : `${submission.tracks.length} tracks: ${submission.tracks.join(', ')}`}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {submission.full_name} · <time dateTime={submission.submitted_at} title={new Date(submission.submitted_at).toLocaleString('en-GB')}>{timeAgo(submission.submitted_at)}</time>
                      </p>
                      {!submission.delivered && (
                        <p className="mt-2 flex items-center gap-1.5 text-sm text-destructive">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          Did not reach the inbox.{' '}
                          {submission.folder_url
                            ? <a href={submission.folder_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Open the tracks in Drive</a>
                            : 'The tracks are in the demos@ Drive.'}
                        </p>
                      )}
                    </div>
                    <Button asChild variant="outline" size="sm" className="self-start">
                      <a href={gmailLink(submission.email)} target="_blank" rel="noopener noreferrer">
                        <Mail />
                        Open in Gmail
                      </a>
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
