'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { logout } from '@/lib/supabase/auth'
import { HomeIcon, EditIcon, LogOutIcon, SettingsIcon } from '@/components/Icons'
import type { Profile } from '@/types'

interface SidebarProps {
  profile: Profile
}

const roleColors: Record<string, string> = {
  student: 'bg-blue-100 text-blue-700',
  lecturer: 'bg-violet-100 text-violet-700',
  admin: 'bg-orange-100 text-orange-700',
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

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const items = navItems(profile.role)
  const initials = `${profile.first_name[0]}${profile.last_name[0]}`.toUpperCase()

  const handleLogout = async () => {
    await logout()
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-full w-60 flex-col bg-white border-r border-gray-200/60 z-30">

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-gray-100 shrink-0">
        <div className="w-7 h-7 rounded-lg bg-[#0A2540] flex items-center justify-center shrink-0">
          <span className="text-white text-[10px] font-black tracking-tight">SC</span>
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900 leading-tight tracking-tight">Smart Campus</p>
          <p className="text-[10px] text-gray-400 leading-tight">Alert System</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-3 mb-2">
          Navigation
        </p>
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={[
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-[#0A2540] text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900',
              ].join(' ')}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-gray-100 shrink-0">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-[#0A2540] flex items-center justify-center shrink-0">
            <span className="text-white text-[10px] font-bold">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate leading-tight">
              {profile.first_name} {profile.last_name}
            </p>
            <span className={`inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded-full capitalize mt-0.5 ${roleColors[profile.role] ?? 'bg-gray-100 text-gray-600'}`}>
              {profile.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            aria-label="Sign out"
          >
            <LogOutIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </aside>
  )
}
