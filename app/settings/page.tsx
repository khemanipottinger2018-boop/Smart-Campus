import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppLayout } from '@/components/AppLayout'
import { SettingsClient } from './SettingsClient'
import type { Profile } from '@/types'

export default async function SettingsPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profileData) redirect('/login')
  const profile = profileData as Profile

  return (
    <AppLayout profile={profile}>
      <SettingsClient profile={profile} />
    </AppLayout>
  )
}
