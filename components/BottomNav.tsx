'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HomeIcon, EditIcon, SettingsIcon } from '@/components/Icons'
import type { Profile } from '@/types'

interface BottomNavProps {
  profile: Profile
}

function navItems(role: string) {
  const items: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: 'Feed', href: '/dashboard', icon: HomeIcon },
  ]
  if (role === 'lecturer' || role === 'admin') {
    items.push({ label: 'Compose', href: '/compose', icon: EditIcon })
  }
  items.push({ label: 'Settings', href: '/settings', icon: SettingsIcon })
  return items
}

export function BottomNav({ profile }: BottomNavProps) {
  const pathname = usePathname()
  const items = navItems(profile.role)

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-md border-t border-gray-200/60">
      <div className="flex items-stretch">
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={[
                'flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-colors duration-150',
                active ? 'text-[#0A2540]' : 'text-gray-400 hover:text-gray-600',
              ].join(' ')}
            >
              <div className={[
                'p-1.5 rounded-xl transition-colors duration-150',
                active ? 'bg-[#0A2540]/8' : '',
              ].join(' ')}>
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-semibold ${active ? 'text-[#0A2540]' : 'text-gray-400'}`}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
      {/* iOS safe area */}
      <div className="h-safe-area-inset-bottom bg-white/90" />
    </nav>
  )
}
