import { redirect } from 'next/navigation'

// Demos now arrive by email, so the dashboard opens on events
export default function DashboardPage() {
  redirect('/dashboard/events')
}
