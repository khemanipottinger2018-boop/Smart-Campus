export type Role = 'student' | 'lecturer' | 'admin'
export type Priority = 'low' | 'medium' | 'high'

export interface Profile {
  id: string
  first_name: string
  last_name: string
  role: Role
  department: string | null
  created_at: string
  onboarded: boolean
}

export interface Announcement {
  id: string
  title: string
  body: string
  created_by: string
  priority: Priority
  is_global: boolean
  created_at: string
  expires_at: string | null
  profiles?: { first_name: string; last_name: string } | null
}

export interface AnnouncementWithRead extends Announcement {
  isRead: boolean
}

export interface AnnouncementTarget {
  id: string
  announcement_id: string
  target_role: Role | null
  target_department: string | null
  target_user_id: string | null
}

export interface AnnouncementRead {
  id: string
  announcement_id: string
  user_id: string
  read_at: string
}
