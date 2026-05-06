'use client'

import { ShieldAlertIcon } from '@/components/Icons'

interface EmergencyBannerProps {
  title: string
}

export function EmergencyBanner({ title }: EmergencyBannerProps) {
  return (
    <div className="relative overflow-hidden bg-red-600 text-white rounded-2xl p-4 mb-6 flex items-center gap-4 shadow-lg shadow-red-600/20 animate-slide-in">
      <div className="shrink-0 w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
        <ShieldAlertIcon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm tracking-wide uppercase text-red-100">Emergency Alert</p>
        <p className="text-white font-medium mt-0.5 leading-snug truncate">{title}</p>
      </div>
      <div className="shrink-0 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
        <span className="text-xs text-red-100 font-medium">Live</span>
      </div>
    </div>
  )
}
