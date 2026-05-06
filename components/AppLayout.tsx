'use client'

import { useRouter } from 'next/navigation'
import { logout } from '@/lib/supabase/auth'
import { LogOutIcon } from '@/components/Icons'
import type { Profile } from '@/types'

interface AppLayoutProps {
  profile: Profile
  children: React.ReactNode
}

const roleColors: Record<string, string> = {
  student: 'bg-blue-100 text-blue-700',
  lecturer: 'bg-violet-100 text-violet-700',
  admin: 'bg-orange-100 text-orange-700',
}

const roleLabels: Record<string, string> = {
  student: 'Student',
  lecturer: 'Lecturer',
  admin: 'Admin',
}

export function AppLayout({ profile, children }: AppLayoutProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push('/login')
    router.refresh()
  }

  const initials = `${profile.first_name[0]}${profile.last_name[0]}`.toUpperCase()

  return (
    <div className="min-h-screen bg-[#F5F5F7]">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">

          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#0A2540] flex items-center justify-center shrink-0">
              <span className="text-white text-[10px] font-black tracking-tight">SC</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm tracking-tight">Smart Campus</span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Role badge */}
            <span className={`hidden sm:inline-flex text-xs font-semibold px-2.5 py-1 rounded-full ${roleColors[profile.role] ?? 'bg-gray-100 text-gray-600'}`}>
              {roleLabels[profile.role] ?? profile.role}
            </span>

            {/* Avatar + name */}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#0A2540] flex items-center justify-center shrink-0">
                <span className="text-white text-[10px] font-bold leading-none">{initials}</span>
              </div>
              <span className="hidden sm:block text-sm font-medium text-gray-700">
                {profile.first_name}
              </span>
            </div>

            {/* Sign out */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 transition-colors duration-150 px-2 py-1.5 rounded-lg hover:bg-gray-100"
              aria-label="Sign out"
            >
              <LogOutIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">{children}</main>
    </div>
  )
}
