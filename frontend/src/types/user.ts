export interface User {
  id: number
  email: string
  is_active: boolean
  email_verified: boolean
  created_at: string
}

export interface UserCreate {
  email: string
  password: string
}

export interface UserUpdate {
  email?: string
  password?: string
}