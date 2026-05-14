'use client'

import { useState, useCallback } from 'react'
import { createAnnouncement } from '@/lib/supabase/announcements'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { ToastContainer, type ToastItem } from '@/components/Toast'
import { SendIcon, InfoIcon, ZapIcon, AlertTriangleIcon, GlobeIcon, UsersIcon } from '@/components/Icons'
import type { Priority } from '@/types'

interface ComposeClientProps {
  userId: string
}

interface FormState {
  title: string
  body: string
  priority: Priority
  isGlobal: boolean
  targetRole: string
  targetDepartment: string
}

const PRIORITIES: { value: Priority; label: string; desc: string; Icon: React.FC<{ className?: string }> }[] = [
  { value: 'low',    label: 'Low',    desc: 'General info',    Icon: InfoIcon },
  { value: 'medium', label: 'Medium', desc: 'Notable update',  Icon: ZapIcon },
  { value: 'high',   label: 'Urgent', desc: 'Needs attention', Icon: AlertTriangleIcon },
]

const priorityActive: Record<Priority, string> = {
  low:    'border-[#0A2540] bg-[#0A2540]/5 text-[#0A2540]',
  medium: 'border-[#FF7A00] bg-orange-50 text-[#FF7A00]',
  high:   'border-red-500 bg-red-50 text-red-600',
}

const ROLES = ['student', 'lecturer', 'admin'] as const

const DEPARTMENTS = [
  'Computing',
  'Business',
  'Engineering',
  'Science',
  'Humanities',
  'Health & Social Care',
] as const

export function ComposeClient({ userId }: ComposeClientProps) {
  const [form, setForm] = useState<FormState>({
    title: '',
    body: '',
    priority: 'low',
    isGlobal: true,
    targetRole: '',
    targetDepartment: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const set = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.body.trim()) {
      setError('Title and message are required.')
      return
    }

    setLoading(true)
    setError(null)

    // Capture before reset to avoid stale closure in toast message
    const { priority, isGlobal, targetRole, targetDepartment } = form

    try {
      await createAnnouncement({
        title: form.title.trim(),
        body: form.body.trim(),
        priority,
        isGlobal,
        createdBy: userId,
        targetRole: isGlobal ? undefined : targetRole || undefined,
        targetDepartment: isGlobal ? undefined : targetDepartment || undefined,
      })
      setForm({ title: '', body: '', priority: 'low', isGlobal: true, targetRole: '', targetDepartment: '' })

      let targetLabel = 'all users'
      if (!isGlobal) {
        if (targetDepartment && targetRole) targetLabel = `${targetDepartment} ${targetRole}s`
        else if (targetDepartment) targetLabel = `${targetDepartment} dept.`
        else if (targetRole) targetLabel = `${targetRole}s`
        else targetLabel = 'selected group'
      }

      setToasts((prev) => [
        ...prev,
        {
          id: `toast-${Date.now()}`,
          message: priority === 'high'
            ? 'Emergency alert broadcast to campus'
            : `Announcement sent to ${targetLabel}`,
          type: priority === 'high' ? 'urgent' : 'info',
        },
      ])
    } catch (err) {
      const msg = err instanceof Error ? err.message
        : typeof err === 'object' && err !== null && 'message' in err
        ? String((err as { message: unknown }).message)
        : 'Failed to send announcement.'
      setError(msg)
      console.error('[Compose] createAnnouncement failed:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Compose</h1>
        <p className="text-sm text-gray-400 mt-0.5">Send an announcement to your campus community</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200/60 shadow-sm overflow-hidden">

        {/* Top accent bar */}
        <div className={[
          'h-1 w-full transition-colors duration-300',
          form.priority === 'high' ? 'bg-red-500' : form.priority === 'medium' ? 'bg-[#FF7A00]' : 'bg-[#0A2540]',
        ].join(' ')} />

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">

          <Input
            label="Title"
            placeholder="Announcement title"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="body" className="text-sm font-medium text-gray-700">Message</label>
            <textarea
              id="body"
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
              placeholder="Write your announcement here…"
              rows={5}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/10 transition-all duration-150 resize-none placeholder:text-gray-400"
            />
          </div>

          {/* Priority */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-gray-700">Priority</span>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map(({ value, label, desc, Icon }) => {
                const active = form.priority === value
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set('priority', value)}
                    className={[
                      'flex flex-col items-start p-3.5 rounded-xl border-2 transition-all duration-150',
                      active ? priorityActive[value] : 'border-gray-200 hover:border-gray-300 text-gray-500',
                    ].join(' ')}
                  >
                    <Icon className="w-4 h-4 mb-2" />
                    <p className="text-sm font-semibold leading-none">{label}</p>
                    <p className="text-xs text-gray-400 mt-1">{desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-100" />

          {/* Broadcast toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={[
                'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-200',
                form.isGlobal ? 'bg-[#0A2540]/8' : 'bg-gray-100',
              ].join(' ')}>
                {form.isGlobal
                  ? <GlobeIcon className="w-4 h-4 text-[#0A2540]" />
                  : <UsersIcon className="w-4 h-4 text-gray-400" />
                }
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {form.isGlobal ? 'Broadcast to everyone' : 'Send to a specific group'}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {form.isGlobal ? 'All students and staff will be notified' : 'Filter by role and/or department below'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => set('isGlobal', !form.isGlobal)}
              role="switch"
              aria-checked={form.isGlobal}
              className={[
                'relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0A2540]',
                form.isGlobal ? 'bg-[#0A2540]' : 'bg-gray-300',
              ].join(' ')}
            >
              <span className={[
                'absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200',
                form.isGlobal ? 'translate-x-5' : 'translate-x-0',
              ].join(' ')} />
            </button>
          </div>

          {/* Target filters */}
          {!form.isGlobal && (
            <div className="flex flex-col gap-3 animate-slide-in">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="targetRole" className="text-sm font-medium text-gray-700">Role</label>
                  <select
                    id="targetRole"
                    value={form.targetRole}
                    onChange={(e) => set('targetRole', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/10 transition-all duration-150"
                  >
                    <option value="">Any role</option>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r.charAt(0).toUpperCase() + r.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="targetDepartment" className="text-sm font-medium text-gray-700">Department</label>
                  <select
                    id="targetDepartment"
                    value={form.targetDepartment}
                    onChange={(e) => set('targetDepartment', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white outline-none focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/10 transition-all duration-150"
                  >
                    <option value="">Any dept.</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
              {(form.targetRole || form.targetDepartment) && (
                <p className="text-xs text-gray-400">
                  Sending to{' '}
                  <span className="font-medium text-gray-600">
                    {[form.targetDepartment, form.targetRole ? `${form.targetRole}s` : ''].filter(Boolean).join(' ')} only
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Feedback */}
          {error && (
            <div className="flex items-start gap-2.5 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl">
              <AlertTriangleIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" loading={loading} className="w-full gap-2">
            <SendIcon className="w-4 h-4" />
            Send announcement
          </Button>

        </form>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
