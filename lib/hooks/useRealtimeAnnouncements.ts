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
  onNewRef.current = onNew

  useEffect(() => {
    setAnnouncements(initial)
    seenIds.current = new Set(initial.map((a) => a.id))
  }, [initial])

  // Merge freshly-polled data, preserving local isRead optimistic state
  const mergePolled = (fresh: AnnouncementWithRead[]) => {
    setAnnouncements((prev) => {
      const prevById = new Map(prev.map((a) => [a.id, a]))
      const newOnes: AnnouncementWithRead[] = []

      for (const a of fresh) {
        if (!seenIds.current.has(a.id)) {
          seenIds.current.add(a.id)
          newOnes.push(a)
        }
      }

      if (newOnes.length === 0) return prev

      newOnes.forEach((a) => onNewRef.current(a))

      // Merge: new ones at top, existing ones keep their local read state
      return fresh.map((a) => prevById.get(a.id) ?? a)
    })
  }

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

  // ── Polling fallback (catches anything realtime misses) ──────
  useEffect(() => {
    const poll = setInterval(async () => {
      try {
        const fresh = await fetchAnnouncements(userId)
        mergePolled(fresh)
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

  return { announcements, markRead }
}
