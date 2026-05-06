'use client'

import { useState } from 'react'
import { InfoIcon, ZapIcon, AlertTriangleIcon } from '@/components/Icons'
import type { AnnouncementWithRead } from '@/types'

const priorityConfig = {
  low: {
    border: 'border-l-gray-200',
    icon: <InfoIcon className="w-3.5 h-3.5 text-gray-400" />,
    badge: null,
  },
  medium: {
    border: 'border-l-[#FF7A00]',
    icon: <ZapIcon className="w-3.5 h-3.5 text-[#FF7A00]" />,
    badge: (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7A00] bg-orange-50 border border-orange-100 px-2 py-0.5 rounded-full">
        <ZapIcon className="w-3 h-3" />
        Medium
      </span>
    ),
  },
  high: {
    border: 'border-l-red-500',
    icon: <AlertTriangleIcon className="w-3.5 h-3.5 text-red-500" />,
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

interface AnnouncementCardProps {
  announcement: AnnouncementWithRead
  onRead: (id: string) => void
  isNew?: boolean
}

export function AnnouncementCard({ announcement, onRead, isNew = false }: AnnouncementCardProps) {
  const [expanded, setExpanded] = useState(false)
  const config = priorityConfig[announcement.priority]

  const handleClick = () => {
    setExpanded((v) => !v)
    if (!announcement.isRead) onRead(announcement.id)
  }

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      className={[
        'group relative bg-white rounded-2xl border border-gray-100 border-l-4 shadow-sm cursor-pointer',
        'transition-all duration-200 hover:shadow-md hover:-translate-y-0.5',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]/20',
        config.border,
        announcement.priority === 'high' ? 'bg-red-50/20' : '',
        isNew ? 'animate-slide-in ring-2 ring-[#FF7A00]/20' : '',
      ].join(' ')}
    >
      <div className="p-5">
        <div className="flex items-start gap-3">
          {/* Unread indicator */}
          <div className="shrink-0 mt-1.5">
            {!announcement.isRead
              ? <span className="block w-2 h-2 rounded-full bg-[#FF7A00]" />
              : <span className="block w-2 h-2 rounded-full bg-transparent" />
            }
          </div>

          <div className="flex-1 min-w-0">
            {/* Header row */}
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
              <span className="shrink-0 text-xs text-gray-400 whitespace-nowrap tabular-nums">
                {formatTime(announcement.created_at)}
              </span>
            </div>

            {/* Body */}
            <p className={[
              'text-sm text-gray-500 leading-relaxed',
              expanded ? '' : 'line-clamp-2',
            ].join(' ')}>
              {announcement.body}
            </p>

            {/* Footer */}
            {announcement.profiles && (
              <div className="flex items-center gap-1.5 mt-2.5">
                <div className="w-4 h-4 rounded-full bg-gray-100 flex items-center justify-center">
                  <span className="text-[9px] font-bold text-gray-400 leading-none">
                    {announcement.profiles.first_name[0]}{announcement.profiles.last_name[0]}
                  </span>
                </div>
                <p className="text-xs text-gray-400">
                  {announcement.profiles.first_name} {announcement.profiles.last_name}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
