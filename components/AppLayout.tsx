'use client'

import { useRouter } from 'next/navigation'
import { logout } from '@/lib/supabase/auth'
import { LogOutIcon } from '@/components/Icons'
import { Sidebar } from '@/components/Sidebar'
import { BottomNav } from '@/components/BottomNav'
import type { Profile } from '@/types'

interface AppLayoutProps {
  profile: Profile
  children: React.ReactNode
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
    <div className="min-h-screen bg-[#F5F5F7] flex">

      {/* Desktop sidebar */}
      <Sidebar profile={profile} />

      {/* Main area — offset by sidebar width on desktop */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-60">

        {/* Mobile top bar */}
        <header className="lg:hidden bg-white/80 backdrop-blur-md border-b border-gray-200/60 sticky top-0 z-20">
          <div className="flex items-center justify-between px-5 h-14">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#0A2540] flex items-center justify-center">
                <span className="text-white text-[10px] font-black tracking-tight">SC</span>
              </div>
              <span className="text-sm font-bold text-gray-900 tracking-tight">Smart Campus</span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#0A2540] flex items-center justify-center">
                <span className="text-white text-[10px] font-bold leading-none">{initials}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Sign out"
              >
                <LogOutIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-5 py-6 pb-28 lg:px-8 lg:py-8 lg:pb-8 max-w-3xl w-full mx-auto">
          {children}
        </main>

      </div>

      {/* Mobile bottom nav */}
      <BottomNav profile={profile} />

    </div>
  )
}
