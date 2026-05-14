import { createClient } from './client'
import type { Profile, Role } from '@/types'

export async function login(email: string, password: string) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signup(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  role: Role,
  department?: string
) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error

  if (data.user) {
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      first_name: firstName,
      last_name: lastName,
      role,
      department: department || null,
    })
    if (profileError) throw profileError
  }

  return data
}

export async function logout() {
  const supabase = createClient()
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getUserProfile(userId: string): Promise<Profile> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data as Profile
}

export async function markOnboarded(userId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from('profiles')
    .update({ onboarded: true })
    .eq('id', userId)
  if (error) throw error
}

export async function resetOnboarding(userId: string) {
  const supabase = createClient()
  const { error } = await supabase
    .from('profiles')
    .update({ onboarded: false })
    .eq('id', userId)
  if (error) throw error
}
