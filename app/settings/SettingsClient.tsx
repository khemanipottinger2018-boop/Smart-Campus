'use client'

import { useRouter } from 'next/navigation'
import { PushToggle } from '@/components/PushToggle'
import { resetOnboarding } from '@/lib/supabase/auth'
import type { Profile } from '@/types'

const roleColors: Record<string, string> = {
  student: 'bg-blue-100 text-blue-700',
  lecturer: 'bg-violet-100 text-violet-700',
  admin: 'bg-orange-100 text-orange-700',
}

interface SettingsClientProps {
  profile: Profile
}

export function SettingsClient({ profile }: SettingsClientProps) {
  const router = useRouter()

  const handleReplayTour = async () => {
    await resetOnboarding(profile.id).catch(console.error)
    router.push('/onboarding?replay=true')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Settings</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage your account and preferences</p>
      </div>

      {/* Account */}
      <section className="bg-white rounded-2xl border border-gray-200/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Account</h2>
        </div>
        <div className="px-5 py-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#0A2540] flex items-center justify-center shrink-0">
            <span className="text-white text-sm font-bold">
              {profile.first_name[0]}{profile.last_name[0]}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {profile.first_name} {profile.last_name}
            </p>
            {profile.department && (
              <p className="text-xs text-gray-500 mt-0.5">{profile.department}</p>
            )}
            <span className={`inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded-full capitalize mt-1 ${roleColors[profile.role] ?? 'bg-gray-100 text-gray-600'}`}>
              {profile.role}
            </span>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="bg-white rounded-2xl border border-gray-200/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
        </div>
        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-900">Push alerts</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Receive browser notifications for new announcements
            </p>
          </div>
          <PushToggle userId={profile.id} inline />
        </div>
      </section>

      {/* About */}
      <section className="bg-white rounded-2xl border border-gray-200/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">About</h2>
        </div>
        <div className="px-5 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-900">App tour</p>
            <p className="text-xs text-gray-500 mt-0.5">Replay the onboarding walkthrough</p>
          </div>
          <button
            onClick={handleReplayTour}
            className="text-sm font-medium text-[#0A2540] hover:underline transition-colors"
          >
            Replay
          </button>
        </div>
      </section>
    </div>
  )
}
