import { redirect } from 'next/navigation'

// Redirect legacy role-based URLs to the dashboard
export default function RoleDashboardPage() {
  redirect('/dashboard/events')
}
