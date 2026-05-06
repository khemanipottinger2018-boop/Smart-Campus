'use client'

import { useEffect } from 'react'
import { BellIcon, AlertTriangleIcon, XIcon } from '@/components/Icons'

export interface ToastItem {
  id: string
  message: string
  type: 'info' | 'urgent'
}

function Toast({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 4500)
    return () => clearTimeout(t)
  }, [toast.id, onDismiss])

  const isUrgent = toast.type === 'urgent'

  return (
    <div
      className={[
        'flex items-center gap-3 pl-3.5 pr-3 py-3 rounded-xl shadow-xl text-sm font-medium animate-slide-up max-w-xs',
        isUrgent
          ? 'bg-red-600 text-white shadow-red-600/25'
          : 'bg-[#0A2540] text-white shadow-[#0A2540]/20',
      ].join(' ')}
    >
      <div className={[
        'shrink-0 w-7 h-7 rounded-lg flex items-center justify-center',
        isUrgent ? 'bg-white/15' : 'bg-white/10',
      ].join(' ')}>
        {isUrgent
          ? <AlertTriangleIcon className="w-4 h-4 text-white" />
          : <BellIcon className="w-4 h-4 text-white" />
        }
      </div>
      <span className="flex-1 leading-snug line-clamp-2">{toast.message}</span>
      <button
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 opacity-60 hover:opacity-100 transition-opacity p-0.5 rounded"
        aria-label="Dismiss"
      >
        <XIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

interface ToastContainerProps {
  toasts: ToastItem[]
  onDismiss: (id: string) => void
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  )
}
