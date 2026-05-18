import api from './api'

export type UserRole = 'STUDENT' | 'TEACHER'

export interface UserProfile {
  first_name: string
  last_name: string
  full_name: string
  email: string
  student_id: string
  phone: string
  avatar_type: 'image' | 'emoji' | null
  avatar: string | null
}

export interface User {
  id: string
  email: string
  username: string
  profile: UserProfile
  roles: UserRole[]
  enrollments: { id: string; course_title: string; batch_code: string }[]
  profile_complete: boolean
}

export async function login(email: string, password: string): Promise<User> {
  const response = await api.post('/accounts/login/', { email, password })
  return response.data.user
}

export async function logout(): Promise<void> {
  await api.post('/accounts/logout/')
}

export async function getMe(): Promise<User> {
  const response = await api.get('/accounts/me/')
  return response.data
}
