import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OnboardingClient } from './OnboardingClient'
import type { Profile } from '@/types'

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: { replay?: string }
}) {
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

  if (profile.onboarded && !searchParams.replay) redirect('/dashboard')

  return <OnboardingClient profile={profile} />
}
