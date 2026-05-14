'use client'

import { useState, useCallback } from 'react'
import { useRealtimeAnnouncements } from '@/lib/hooks/useRealtimeAnnouncements'
import { markAsRead, deleteAnnouncement } from '@/lib/supabase/announcements'
import { AnnouncementCard } from '@/components/AnnouncementCard'
import { Tabs } from '@/components/Tabs'
import { ToastContainer, type ToastItem } from '@/components/Toast'
import { EmergencyBanner } from '@/components/EmergencyBanner'
import { BellIcon, MegaphoneIcon, AlertTriangleIcon, InboxIcon, RadioIcon } from '@/components/Icons'
import type { AnnouncementWithRead } from '@/types'

type FilterTab = 'all' | 'unread' | 'urgent'

interface DashboardClientProps {
  initialAnnouncements: AnnouncementWithRead[]
  userId: string
  userRole: string
}

const DISMISSED_KEY = (userId: string) => `sc_dismissed_${userId}`

function loadDismissed(userId: string): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    return new Set(JSON.parse(localStorage.getItem(DISMISSED_KEY(userId)) ?? '[]'))
  } catch { return new Set() }
}

export function DashboardClient({ initialAnnouncements, userId, userRole }: DashboardClientProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [newIds, setNewIds] = useState<Set<string>>(new Set())
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => loadDismissed(userId))

  const handleNew = useCallback((ann: AnnouncementWithRead) => {
    setToasts((prev) => [
      ...prev,
      { id: ann.id, message: ann.title, type: ann.priority === 'high' ? 'urgent' : 'info' },
    ])
    setNewIds((prev) => new Set(prev).add(ann.id))
    setTimeout(() => {
      setNewIds((prev) => {
        const next = new Set(prev)
        next.delete(ann.id)
        return next
      })
    }, 3500)
  }, [])

  const { announcements, markRead: markReadLocal, removeAnnouncement } = useRealtimeAnnouncements(
    initialAnnouncements,
    userId,
    handleNew
  )

  const handleRead = async (id: string) => {
    markReadLocal(id)
    await markAsRead(id, userId).catch(console.error)
  }

  const handleDelete = async (id: string) => {
    removeAnnouncement(id)
    await deleteAnnouncement(id).catch(console.error)
  }

  const handleDismiss = (id: string) => {
    markReadLocal(id)
    removeAnnouncement(id)
    setDismissedIds((prev) => {
      const next = new Set(prev).add(id)
      localStorage.setItem(DISMISSED_KEY(userId), JSON.stringify(Array.from(next)))
      return next
    })
  }

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const visible = announcements.filter((a) => !dismissedIds.has(a.id))

  const total = visible.length
  const unreadCount = visible.filter((a) => !a.isRead).length
  const urgentCount = visible.filter((a) => a.priority === 'high').length
  const activeEmergency = visible.find((a) => a.priority === 'high' && !a.isRead && a.created_by !== userId)

  const filtered = visible.filter((a) => {
    if (activeTab === 'unread') return !a.isRead
    if (activeTab === 'urgent') return a.priority === 'high'
    return true
  })

  return (
    <>
      {activeEmergency && <EmergencyBanner title={activeEmergency.title} />}

      {/* Page header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Announcements</h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {unreadCount > 0 ? `${unreadCount} unread message${unreadCount !== 1 ? 's' : ''}` : 'You\'re all caught up'}
            </p>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-green-50 border border-green-100">
            <RadioIcon className="w-3 h-3 text-green-500" />
            <span className="text-xs font-medium text-green-600">Live</span>
          </div>
        </div>
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <MegaphoneIcon className="w-4 h-4 text-gray-300" />
          </div>
          <p className="text-2xl font-bold text-gray-900 tabular-nums">{total}</p>
          <p className="text-xs text-gray-400 mt-0.5">Total</p>
        </div>

        <div className={[
          'rounded-2xl p-4 border shadow-sm transition-colors duration-300',
          unreadCount > 0 ? 'bg-orange-50 border-orange-100' : 'bg-white border-gray-100',
        ].join(' ')}>
          <div className="flex items-center justify-between mb-2">
            <BellIcon className={`w-4 h-4 ${unreadCount > 0 ? 'text-[#FF7A00]' : 'text-gray-300'}`} />
          </div>
          <p className={`text-2xl font-bold tabular-nums ${unreadCount > 0 ? 'text-[#FF7A00]' : 'text-gray-900'}`}>
            {unreadCount}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Unread</p>
        </div>

        <div className={[
          'rounded-2xl p-4 border shadow-sm transition-colors duration-300',
          urgentCount > 0 ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100',
        ].join(' ')}>
          <div className="flex items-center justify-between mb-2">
            <AlertTriangleIcon className={`w-4 h-4 ${urgentCount > 0 ? 'text-red-500' : 'text-gray-300'}`} />
          </div>
          <p className={`text-2xl font-bold tabular-nums ${urgentCount > 0 ? 'text-red-600' : 'text-gray-900'}`}>
            {urgentCount}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Urgent</p>
        </div>
      </div>

      {/* Filters */}
      <Tabs
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread', count: unreadCount },
          { id: 'urgent', label: 'Urgent', count: urgentCount },
        ]}
        active={activeTab}
        onChange={(id) => setActiveTab(id as FilterTab)}
      />

      {/* Feed */}
      <div className="mt-5 flex flex-col gap-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <InboxIcon className="w-7 h-7 text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">Nothing here</p>
            <p className="text-xs text-gray-400 mt-1">
              {activeTab === 'unread' ? 'No unread announcements' : activeTab === 'urgent' ? 'No urgent alerts' : 'No announcements yet'}
            </p>
          </div>
        ) : (
          filtered.map((a) => (
            <AnnouncementCard
              key={a.id}
              announcement={a}
              onRead={handleRead}
              onDelete={handleDelete}
              onDismiss={handleDismiss}
              canDelete={a.created_by === userId || userRole === 'admin'}
              canDismiss={a.created_by !== userId && userRole !== 'admin'}
              isNew={newIds.has(a.id)}
            />
          ))
        )}
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}
