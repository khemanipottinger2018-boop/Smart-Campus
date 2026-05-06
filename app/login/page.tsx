'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, signup, getUserProfile } from '@/lib/supabase/auth'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { BellIcon, ShieldAlertIcon, UsersIcon } from '@/components/Icons'
import type { Role } from '@/types'

type Mode = 'login' | 'signup'

interface FormState {
  email: string
  password: string
  firstName: string
  lastName: string
  role: Role
  department: string
}

const initialForm: FormState = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  role: 'student',
  department: '',
}

const features = [
  { icon: BellIcon, text: 'Real-time alerts delivered instantly' },
  { icon: UsersIcon, text: 'Role-based access for students and staff' },
  { icon: ShieldAlertIcon, text: 'Emergency broadcasts campus-wide' },
]

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('login')
  const [form, setForm] = useState<FormState>(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (mode === 'login') {
        const { user } = await login(form.email, form.password)
        if (!user) throw new Error('Login failed — please try again.')
        const profile = await getUserProfile(user.id)
        router.push(profile.role === 'student' ? '/dashboard' : '/compose')
      } else {
        if (!form.firstName.trim() || !form.lastName.trim()) {
          throw new Error('First and last name are required.')
        }
        await signup(
          form.email,
          form.password,
          form.firstName.trim(),
          form.lastName.trim(),
          form.role,
          form.department.trim() || undefined
        )
        router.push(form.role === 'student' ? '/dashboard' : '/compose')
      }
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
          ? String((err as { message: unknown }).message)
          : 'Something went wrong.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-[#F5F5F7]">

      {/*  Left brand panel (desktop only)  */}
      <div
        className="hidden lg:flex w-[400px] shrink-0 bg-[#0A2540] flex-col justify-between p-10 relative overflow-hidden"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px)',
          backgroundSize: '28px 28px',
        }}
      >
        {/* Decorative glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#FF7A00]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        {/* Logo */}
        <div className="flex items-center gap-3 relative">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
            <span className="text-white text-sm font-black tracking-tight">SC</span>
          </div>
          <span className="text-white font-semibold tracking-tight">Smart Campus</span>
        </div>

        {/* Tagline + features */}
        <div className="relative">
          <h2 className="text-3xl font-bold text-white leading-tight tracking-tight">
            Campus alerts,<br />delivered instantly.
          </h2>
          <p className="text-[#7FA8C8] mt-3 text-sm leading-relaxed">
            Stay connected with real-time announcements from your institution.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/8 border border-white/10 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#7FA8C8]" />
                </div>
                <span className="text-sm text-[#7FA8C8] leading-snug">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-white/25 relative">
          Knox Community College &middot; {new Date().getFullYear()}
        </p>
      </div>

      {/*  Right form panel  */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">

          {/* Mobile-only wordmark */}
          <div className="flex flex-col items-center mb-8 lg:hidden">
            <div className="w-12 h-12 rounded-2xl bg-[#0A2540] flex items-center justify-center mb-3">
              <span className="text-white font-black text-base tracking-tight">SC</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">Smart Campus</h1>
            <p className="text-sm text-gray-400 mt-1">Campus Alert System</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-7">

            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                {mode === 'login' ? 'Welcome back' : 'Create account'}
              </h2>
              <p className="text-sm text-gray-400 mt-0.5">
                {mode === 'login' ? 'Sign in to your campus account' : 'Join your campus network'}
              </p>
            </div>

            {/* Mode toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
              {(['login', 'signup'] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchMode(m)}
                  className={[
                    'flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-150',
                    mode === m
                      ? 'bg-white text-[#0A2540] shadow-sm'
                      : 'text-gray-500 hover:text-gray-700',
                  ].join(' ')}
                >
                  {m === 'login' ? 'Sign in' : 'Sign up'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === 'signup' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="First name"
                      placeholder="Jane"
                      value={form.firstName}
                      onChange={(e) => set('firstName', e.target.value)}
                      autoComplete="given-name"
                      required
                    />
                    <Input
                      label="Last name"
                      placeholder="Doe"
                      value={form.lastName}
                      onChange={(e) => set('lastName', e.target.value)}
                      autoComplete="family-name"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="role" className="text-sm font-medium text-gray-700">Role</label>
                    <select
                      id="role"
                      value={form.role}
                      onChange={(e) => set('role', e.target.value as Role)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/10 transition-all duration-150"
                    >
                      <option value="student">Student</option>
                      <option value="lecturer">Lecturer</option>
                    </select>
                  </div>

                  <Input
                    label="Department (optional)"
                    placeholder="Computer Science"
                    value={form.department}
                    onChange={(e) => set('department', e.target.value)}
                  />
                </>
              )}

              <Input
                label="Email"
                type="email"
                placeholder="you@stu.kcc.edu.jm"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                autoComplete="email"
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />

              {error && (
                <div className="flex items-start gap-2.5 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
                  <ShieldAlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" loading={loading} className="w-full mt-1">
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
