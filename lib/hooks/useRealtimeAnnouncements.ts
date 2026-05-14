'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { fetchAnnouncements } from '@/lib/supabase/announcements'
import type { AnnouncementWithRead } from '@/types'

const POLL_INTERVAL_MS = 5_000

export function useRealtimeAnnouncements(
  initial: AnnouncementWithRead[],
  userId: string,
  onNew: (ann: AnnouncementWithRead) => void
) {
  const [announcements, setAnnouncements] = useState<AnnouncementWithRead[]>(initial)
  const onNewRef = useRef(onNew)
  const seenIds = useRef<Set<string>>(new Set(initial.map((a) => a.id)))
  // IDs removed from local state but not yet confirmed deleted in DB.
  // Prevents the poll from treating them as "new" and restoring them.
  const pendingDeletes = useRef<Set<string>>(new Set())
  onNewRef.current = onNew

  useEffect(() => {
    setAnnouncements(initial)
    seenIds.current = new Set(initial.map((a) => a.id))
    pendingDeletes.current = new Set()
  }, [initial])

  // ── Supabase Realtime ────────────────────────────────────────
  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel('public:announcements')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'announcements' },
        (payload) => {
          const incoming = payload.new as AnnouncementWithRead
          if (seenIds.current.has(incoming.id)) return
          seenIds.current.add(incoming.id)
          const withRead: AnnouncementWithRead = { ...incoming, isRead: false }
          setAnnouncements((prev) => [withRead, ...prev])
          onNewRef.current(withRead)
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'announcements' },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id
          // DB confirmed the delete — clean up tracking sets
          seenIds.current.delete(deletedId)
          pendingDeletes.current.delete(deletedId)
          setAnnouncements((prev) => prev.filter((a) => a.id !== deletedId))
        }
      )
      .subscribe((status) => {
        console.log('[Realtime] status:', status)
        if (status === 'CHANNEL_ERROR') {
          console.warn('[Realtime] subscription error — polling will cover it')
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  // ── Polling fallback ─────────────────────────────────────────
  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const fresh = await fetchAnnouncements(userId)

        // Exclude items we've already optimistically removed — don't let the
        // poll restore them before the DB delete fires (race condition fix).
        const effective = fresh.filter((a) => !pendingDeletes.current.has(a.id))

        // Detect genuinely new items (posted by someone else since last poll)
        const newOnes: AnnouncementWithRead[] = []
        for (const a of effective) {
          if (!seenIds.current.has(a.id)) {
            seenIds.current.add(a.id)
            newOnes.push(a)
          }
        }
        newOnes.forEach((a) => onNewRef.current(a))

        // Single state update: merge read state from prev, apply DB truth
        setAnnouncements((prev) => {
          const prevById = new Map(prev.map((a) => [a.id, a]))
          return effective.map((a) => prevById.get(a.id) ?? a)
        })
      } catch {
        // silent — realtime is primary
      }
    }, POLL_INTERVAL_MS)

    return () => clearInterval(poll)
  }, [userId])

  const markRead = (announcementId: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === announcementId ? { ...a, isRead: true } : a))
    )
  }

  const removeAnnouncement = (announcementId: string) => {
    // Track as pending so the poll doesn't restore it before the DB delete fires
    pendingDeletes.current.add(announcementId)
    setAnnouncements((prev) => prev.filter((a) => a.id !== announcementId))
  }

  return { announcements, markRead, removeAnnouncement }
}
