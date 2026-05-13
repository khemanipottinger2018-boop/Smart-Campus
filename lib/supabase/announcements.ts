import { createClient } from './client'
import type { AnnouncementWithRead, Priority } from '@/types'

function expiresAt(priority: Priority): string {
  const d = new Date()
  if (priority === 'low') {
    d.setHours(d.getHours() + 24)
  } else {
    d.setDate(d.getDate() + 7)
  }
  return d.toISOString()
}

export async function fetchAnnouncements(userId: string): Promise<AnnouncementWithRead[]> {
  const supabase = createClient()
  const now = new Date().toISOString()

  const [announcementsResult, readsResult] = await Promise.all([
    supabase
      .from('announcements')
      .select('*, profiles:created_by(first_name, last_name)')
      .or(`expires_at.is.null,expires_at.gt.${now}`)
      .order('created_at', { ascending: false }),
    supabase
      .from('announcement_reads')
      .select('announcement_id')
      .eq('user_id', userId),
  ])

  if (announcementsResult.error) throw announcementsResult.error

  const readSet = new Set(
    (readsResult.data ?? []).map((r) => r.announcement_id as string)
  )

  return (announcementsResult.data ?? []).map((a) => ({
    ...a,
    isRead: readSet.has(a.id as string),
  })) as AnnouncementWithRead[]
}

export async function createAnnouncement(params: {
  title: string
  body: string
  priority: Priority
  isGlobal: boolean
  createdBy: string
  targetRole?: string
  targetDepartment?: string
}) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: params.title,
      body: params.body,
      priority: params.priority,
      is_global: params.isGlobal,
      created_by: params.createdBy,
      expires_at: expiresAt(params.priority),
    })
    .select()
    .single()

  if (error) {
    console.error('[createAnnouncement] Supabase error:', error.code, error.message, error.details, error.hint)
    throw error
  }

  // Fire push notifications (non-blocking — don't fail the compose if push fails)
  fetch('/api/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: params.title,
      body: params.body,
      priority: params.priority,
      announcementId: data.id,
    }),
  }).catch((err) => console.warn('[Push] send failed:', err))

  if (!params.isGlobal && (params.targetRole || params.targetDepartment)) {
    const { error: targetError } = await supabase.from('announcement_targets').insert({
      announcement_id: data.id,
      target_role: params.targetRole || null,
      target_department: params.targetDepartment || null,
      target_user_id: null,
    })
    if (targetError) throw targetError
  }

  return data
}

export async function deleteAnnouncement(announcementId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from('announcements')
    .delete()
    .eq('id', announcementId)
  if (error) throw error
}

export async function markAsRead(announcementId: string, userId: string) {
  const supabase = createClient()
  const { error } = await supabase.from('announcement_reads').upsert(
    { announcement_id: announcementId, user_id: userId, read_at: new Date().toISOString() },
    { onConflict: 'announcement_id,user_id' }
  )
  if (error) throw error
}
