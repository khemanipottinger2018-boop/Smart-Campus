'use client'

import { useState, useRef } from 'react'
import { ZapIcon, AlertTriangleIcon, TrashIcon, XIcon } from '@/components/Icons'
import type { AnnouncementWithRead } from '@/types'

const SWIPE_THRESHOLD = 72

const priorityConfig = {
  low: {
    border: 'border-l-gray-200',
    badge: null,
  },
  medium: {
    border: 'border-l-[#FF7A00]',
    badge: (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7A00] bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">
        <ZapIcon className="w-3 h-3" />
        Medium
      </span>
    ),
  },
  high: {
    border: 'border-l-red-500',
    badge: (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
        <AlertTriangleIcon className="w-3 h-3" />
        Urgent
      </span>
    ),
  },
}

function formatTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(diff / 3_600_000)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(diff / 86_400_000)}d ago`
}

function formatExpiry(expiresAt: string | null, priority: string): string | null {
  if (!expiresAt) return null
  const diff = new Date(expiresAt).getTime() - Date.now()
  if (diff <= 0) return null
  const hours = Math.floor(diff / 3_600_000)
  if (hours < 1) return 'Expires in <1h'
  if (hours < 24) return `Expires in ${hours}h`
  const days = Math.floor(diff / 86_400_000)
  return `Expires in ${days}d`
}

interface AnnouncementCardProps {
  announcement: AnnouncementWithRead
  onRead: (id: string) => void
  onDelete?: (id: string) => void
  onDismiss?: (id: string) => void
  canDelete?: boolean
  canDismiss?: boolean
  isNew?: boolean
}

export function AnnouncementCard({
  announcement,
  onRead,
  onDelete,
  onDismiss,
  canDelete = false,
  canDismiss = false,
  isNew = false,
}: AnnouncementCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const touchStartX = useRef(0)
  const config = priorityConfig[announcement.priority]
  const expiry = formatExpiry(announcement.expires_at, announcement.priority)

  const canSwipe = canDelete || canDismiss

  const handleClick = () => {
    if (dragX !== 0) return // swipe in progress, don't expand
    setExpanded((v) => !v)
    if (!announcement.isRead) onRead(announcement.id)
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirmDelete) {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
    } else {
      onDelete?.(announcement.id)
    }
  }

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDismiss?.(announcement.id)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canSwipe) return
    touchStartX.current = e.touches[0].clientX
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!canSwipe) return
    const dx = e.touches[0].clientX - touchStartX.current
    if (dx < 0) setDragX(Math.max(dx, -110))
  }

  const handleTouchEnd = () => {
    if (!canSwipe) return
    setIsDragging(false)
    if (dragX <= -SWIPE_THRESHOLD) {
      setDragX(0)
      if (canDelete) onDelete?.(announcement.id)
      else if (canDismiss) onDismiss?.(announcement.id)
    } else {
      setDragX(0)
    }
  }

  const swipeProgress = Math.min(Math.abs(dragX) / SWIPE_THRESHOLD, 1)

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Action background revealed on swipe */}
      {canSwipe && (
        <div
          className={[
            'absolute inset-y-0 right-0 flex items-center justify-center w-24',
            canDelete ? 'bg-red-500' : 'bg-gray-400',
          ].join(' ')}
          style={{ opacity: swipeProgress }}
        >
          {canDelete
            ? <TrashIcon className="w-5 h-5 text-white" />
            : <XIcon className="w-5 h-5 text-white" />}
        </div>
      )}

    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        transform: `translateX(${dragX}px)`,
        transition: isDragging ? 'none' : 'transform 0.2s ease',
      }}
      className={[
        'group relative bg-white rounded-2xl border border-gray-100 border-l-4 shadow-sm cursor-pointer',
        'hover:shadow-md hover:-translate-y-0.5',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]/20',
        isDragging ? '' : 'transition-all duration-200',
        config.border,
        announcement.priority === 'high' ? 'bg-red-50/20' : '',
        isNew ? 'animate-slide-in ring-2 ring-[#FF7A00]/20' : '',
      ].join(' ')}
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          {/* Unread dot */}
          <div className="shrink-0 mt-1.5">
            <span className={`block w-2 h-2 rounded-full transition-colors ${!announcement.isRead ? 'bg-[#FF7A00]' : 'bg-transparent'}`} />
          </div>

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-1.5">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <h3 className={[
                  'text-sm font-semibold leading-snug',
                  !announcement.isRead ? 'text-gray-900' : 'text-gray-500',
                ].join(' ')}>
                  {announcement.title}
                </h3>
                {config.badge}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-gray-400 whitespace-nowrap tabular-nums">
                  {formatTime(announcement.created_at)}
                </span>

                {/* Delete — creator / admin only */}
                {canDelete && (
                  <button
                    onClick={handleDeleteClick}
                    className={[
                      'transition-all duration-150 rounded-lg px-2 py-1 text-xs font-medium flex items-center gap-1',
                      'opacity-0 group-hover:opacity-100',
                      confirmDelete
                        ? 'bg-red-100 text-red-600 opacity-100'
                        : 'text-gray-400 hover:text-red-500 hover:bg-red-50',
                    ].join(' ')}
                    aria-label="Delete announcement"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    {confirmDelete && <span>Confirm</span>}
                  </button>
                )}

                {/* Dismiss — viewers only */}
                {canDismiss && (
                  <button
                    onClick={handleDismiss}
                    className="opacity-0 group-hover:opacity-100 transition-all duration-150 p-1 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-100"
                    aria-label="Dismiss announcement"
                  >
                    <XIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <p className={[
              'text-sm text-gray-500 leading-relaxed',
              expanded ? '' : 'line-clamp-2',
            ].join(' ')}>
              {announcement.body}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between mt-2.5">
              {announcement.profiles ? (
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <span className="text-[9px] font-bold text-gray-400 leading-none">
                      {announcement.profiles.first_name[0]}{announcement.profiles.last_name[0]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {announcement.profiles.first_name} {announcement.profiles.last_name}
                  </p>
                </div>
              ) : <span />}

              {expiry && (
                <span className="text-[10px] text-gray-300 font-medium tabular-nums">{expiry}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}
