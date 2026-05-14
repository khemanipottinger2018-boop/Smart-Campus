'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { markOnboarded } from '@/lib/supabase/auth'
import { PushToggle } from '@/components/PushToggle'
import { Button } from '@/components/Button'
import {
  RadioIcon,
  EditIcon,
  BellIcon,
  CheckCircleIcon,
  MegaphoneIcon,
} from '@/components/Icons'
import type { Profile } from '@/types'

interface Step {
  icon: React.ComponentType<{ className?: string }>
  iconBg: string
  iconColor: string
  title: string
  body: string
  extra?: React.ReactNode
}

interface OnboardingClientProps {
  profile: Profile
}

export function OnboardingClient({ profile }: OnboardingClientProps) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [completing, setCompleting] = useState(false)

  const isLecturer = profile.role === 'lecturer' || profile.role === 'admin'

  const steps: Step[] = [
    {
      icon: MegaphoneIcon,
      iconBg: 'bg-[#0A2540]',
      iconColor: 'text-white',
      title: 'Welcome to Smart Campus',
      body: 'Your real-time campus alert system. Stay connected with announcements from your lecturers and college administration.',
    },
    {
      icon: RadioIcon,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-500',
      title: 'Live announcement feed',
      body: "Announcements appear the moment they're posted. Priority badges tell you what needs immediate attention — urgent alerts pulse at the top.",
    },
    ...(isLecturer
      ? [
          {
            icon: EditIcon,
            iconBg: 'bg-violet-50',
            iconColor: 'text-violet-600',
            title: 'Post to the campus',
            body: 'Compose announcements with Low, Medium, or Urgent priority. Broadcast to everyone or target specific groups.',
          } as Step,
        ]
      : []),
    {
      icon: BellIcon,
      iconBg: 'bg-orange-50',
      iconColor: 'text-[#FF7A00]',
      title: 'Never miss an alert',
      body: 'Enable push notifications to receive alerts on your device even when the app is closed.',
      extra: (
        <div className="mt-2">
          <PushToggle userId={profile.id} inline />
        </div>
      ),
    },
    {
      icon: CheckCircleIcon,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-500',
      title: "You're all set!",
      body: "Head to the dashboard to see what's happening on campus right now.",
    },
  ]

  const isLast = step === steps.length - 1
  const current = steps[step]

  const finish = useCallback(async () => {
    setCompleting(true)
    await markOnboarded(profile.id).catch(console.error)
    router.push('/dashboard')
  }, [profile.id, router])

  const handleNext = useCallback(() => {
    if (isLast) finish()
    else setStep((s) => s + 1)
  }, [isLast, finish])

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-between px-6">

      {/* Top bar */}
      <div className="w-full max-w-sm flex items-center justify-between pt-14">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0A2540] flex items-center justify-center shrink-0">
            <span className="text-white text-[10px] font-black tracking-tight">SC</span>
          </div>
          <span className="text-sm font-bold text-gray-900 tracking-tight">Smart Campus</span>
        </div>
        {!isLast && (
          <button
            onClick={finish}
            disabled={completing}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            Skip
          </button>
        )}
      </div>

      {/* Step content */}
      <div
        key={step}
        className="w-full max-w-sm flex flex-col items-center text-center flex-1 justify-center gap-7 py-10"
      >
        <div className={`w-28 h-28 rounded-[2rem] ${current.iconBg} flex items-center justify-center shadow-sm`}>
          <current.icon className={`w-14 h-14 ${current.iconColor}`} />
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-tight">
            {current.title}
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-[260px] mx-auto">
            {current.body}
          </p>
        </div>

        {current.extra}
      </div>

      {/* Footer */}
      <div className="w-full max-w-sm flex flex-col items-center gap-5 pb-14">
        {/* Progress dots */}
        <div className="flex items-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={[
                'rounded-full transition-all duration-300',
                i === step
                  ? 'w-6 h-2 bg-[#0A2540]'
                  : i < step
                  ? 'w-2 h-2 bg-[#0A2540]/30'
                  : 'w-2 h-2 bg-gray-200',
              ].join(' ')}
            />
          ))}
        </div>

        <Button onClick={handleNext} loading={completing} className="w-full">
          {isLast ? 'Go to Dashboard' : 'Next'}
        </Button>
      </div>

    </div>
  )
}
