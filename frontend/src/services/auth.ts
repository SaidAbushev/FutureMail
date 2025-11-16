import api from './api'
import { User } from '@/types/user'

interface LoginResponse {
  access_token: string
  token_type: string
  user: User
}

export const authService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)

    const { data } = await api.post<{ access_token: string; token_type: string }>(
      '/auth/login',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )

    // Get user info after login
    const userResponse = await api.get<User>('/users/me')

    return {
      ...data,
      user: userResponse.data,
    }
  },

  async register(
    email: string,
    username: string,
    password: string,
    fullName?: string
  ): Promise<User> {
    const { data } = await api.post<User>('/auth/register', {
      email,
      username,
      password,
      full_name: fullName,
    })
    return data
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await api.get<User>('/users/me')
    return data
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    const { data } = await api.put<User>('/users/me', updates)
    return data
  },
}