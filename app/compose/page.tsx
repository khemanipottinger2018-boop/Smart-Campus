import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppLayout } from '@/components/AppLayout'
import { ComposeClient } from './ComposeClient'
import type { Profile } from '@/types'

export default async function ComposePage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profileData) redirect('/login')
  const profile = profileData as Profile

  if (profile.role === 'student') redirect('/dashboard') // students can't compose

  return (
    <AppLayout profile={profile}>
      <ComposeClient userId={user.id} />
    </AppLayout>
  )
}
