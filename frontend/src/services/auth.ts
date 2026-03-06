import api from './api'
import { User } from '@/types/user'

interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

interface LoginResult {
  access_token: string
  refresh_token: string
  user: User
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResult> {
    const formData = new FormData()
    formData.append('username', email) // OAuth2 form uses 'username' field
    formData.append('password', password)

    const { data } = await api.post<TokenResponse>(
      '/auth/login',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )

    localStorage.setItem('token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)

    const userResponse = await api.get<User>('/users/me')

    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      user: userResponse.data,
    }
  },

  async register(email: string, password: string): Promise<User> {
    const { data } = await api.post<User>('/auth/register', { email, password })
    return data
  },

  async refreshToken(): Promise<TokenResponse> {
    const refreshToken = localStorage.getItem('refresh_token')
    const { data } = await api.post<TokenResponse>('/auth/refresh', {
      refresh_token: refreshToken,
    })
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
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

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.put('/users/me', {
      current_password: currentPassword,
      password: newPassword,
    })
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('refresh_token')
  },
}