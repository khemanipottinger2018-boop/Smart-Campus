'use client'

import { useEffect, useState } from 'react'
import { BellIcon } from '@/components/Icons'
import { getPermissionStatus, subscribeToPush, unsubscribeFromPush, type PushStatus } from '@/lib/push/subscribe'

interface PushToggleProps {
  userId: string
  compact?: boolean
  inline?: boolean
}

export function PushToggle({ userId, compact = false, inline = false }: PushToggleProps) {
  const [status, setStatus] = useState<PushStatus>('default')
  const [loading, setLoading] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

  useEffect(() => {
    getPermissionStatus().then(setStatus)

    // Auto-update when the user changes notification permission in browser settings.
    if (!('permissions' in navigator)) return
    navigator.permissions
      .query({ name: 'notifications' as PermissionName })
      .then((result) => {
        const map: Record<PermissionState, PushStatus> = {
          granted: 'granted',
          denied: 'denied',
          prompt: 'default',
        }
        result.addEventListener('change', () => {
          setStatus(map[result.state] ?? 'default')
          setShowHelp(false)
        })
      })
      .catch(() => {})
  }, [])

  if (status === 'unsupported') return null

  const isGranted = status === 'granted'
  const isDenied = status === 'denied'

  const handleClick = async () => {
    if (isDenied) {
      // Try requesting again — works if the user re-enabled in browser settings
      // but our cached state hasn't updated yet. If still denied, show guidance.
      const perm = await Notification.requestPermission().catch(() => 'denied' as NotificationPermission)
      if (perm === 'granted') {
        setLoading(true)
        const result = await subscribeToPush(userId)
        setStatus(result)
        setLoading(false)
      } else {
        setShowHelp((v) => !v)
      }
      return
    }

    setLoading(true)
    if (isGranted) {
      await unsubscribeFromPush()
      setStatus('default')
    } else {
      const result = await subscribeToPush(userId)
      setStatus(result)
    }
    setLoading(false)
  }

  if (compact) {
    return (
      <button
        onClick={handleClick}
        disabled={loading}
        title={
          isDenied
            ? 'Notifications blocked — click to try enabling'
            : isGranted
            ? 'Disable push notifications'
            : 'Enable push notifications'
        }
        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
      >
        <div className="relative">
          <BellIcon className="w-4 h-4" />
          {isGranted && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-green-500 rounded-full" />}
          {isDenied && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-400 rounded-full" />}
        </div>
      </button>
    )
  }

  if (inline) {
    return (
      <div className="flex flex-col items-end gap-2">
        <button
          onClick={handleClick}
          disabled={loading}
          className={[
            'flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium border transition-all duration-150 disabled:opacity-50',
            isDenied
              ? 'text-gray-400 border-gray-200 hover:bg-gray-50 hover:text-gray-600'
              : isGranted
              ? 'bg-[#0A2540]/5 text-[#0A2540] border-[#0A2540]/20'
              : 'text-gray-500 border-gray-200 hover:bg-gray-50 hover:text-gray-900',
          ].join(' ')}
        >
          <div className="relative shrink-0">
            <BellIcon className="w-4 h-4" />
            {isGranted && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-green-500 rounded-full" />}
            {isDenied && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-400 rounded-full" />}
          </div>
          <span>
            {loading ? 'Setting up…' : isDenied ? 'Blocked' : isGranted ? 'On' : 'Enable'}
          </span>
        </button>

        {showHelp && isDenied && (
          <p className="text-xs text-gray-400 text-right max-w-[220px] leading-relaxed">
            Click the <strong className="text-gray-600">lock icon</strong> in your browser&apos;s address bar
            {' → '}<strong className="text-gray-600">Site settings</strong>
            {' → '}set <strong className="text-gray-600">Notifications</strong> to Allow, then reload.
          </p>
        )}
      </div>
    )
  }

  // Default (sidebar) variant — kept for potential future use
  return (
    <div>
      <button
        onClick={handleClick}
        disabled={loading}
        className={[
          'w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 disabled:opacity-50',
          isDenied
            ? 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
            : isGranted
            ? 'bg-[#0A2540]/5 text-[#0A2540]'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900',
        ].join(' ')}
      >
        <div className="relative shrink-0">
          <BellIcon className="w-4 h-4" />
          {isGranted && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-green-500 rounded-full" />}
          {isDenied && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-400 rounded-full" />}
        </div>
        <span>
          {loading ? 'Setting up…' : isDenied ? 'Blocked — tap to retry' : isGranted ? 'Alerts on' : 'Enable alerts'}
        </span>
      </button>
    </div>
  )
}
