import { redirect } from 'next/navigation'
import { getAccess } from '@/lib/access'

// Only approved emails see the dashboard pages; the API routes check again on every request
export default async function DashboardAccessLayout({ children }: { children: React.ReactNode }) {
  const access = await getAccess()
  if (access === 'signed-out') redirect('/sign-in')
  if (access === 'not-approved') redirect('/unauthorized')
  return children
}
