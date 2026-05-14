import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppLayout } from '@/components/AppLayout'
import { DashboardClient } from './DashboardClient'
import type { Profile, AnnouncementWithRead } from '@/types'

export default async function DashboardPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profileData) redirect('/login')
  const profile = profileData as Profile

  if (!profile.onboarded) redirect('/onboarding')

  // All roles can view the feed — lecturers/admins just also have /compose

  // Use the server client (has session via cookies) — browser client has no session server-side
  const [announcementsResult, readsResult] = await Promise.all([
    supabase
      .from('announcements')
      .select('*, profiles:created_by(first_name, last_name)')
      .order('created_at', { ascending: false }),
    supabase
      .from('announcement_reads')
      .select('announcement_id')
      .eq('user_id', user.id),
  ])

  const readSet = new Set(
    (readsResult.data ?? []).map((r) => r.announcement_id as string)
  )

  const announcements: AnnouncementWithRead[] = (announcementsResult.data ?? []).map((a) => ({
    ...a,
    isRead: readSet.has(a.id as string),
  })) as AnnouncementWithRead[]

  return (
    <AppLayout profile={profile}>
      <DashboardClient initialAnnouncements={announcements} userId={user.id} userRole={profile.role} />
    </AppLayout>
  )
}
