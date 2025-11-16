import api from './api'
import { Capsule, CapsuleCreate, CapsuleUpdate } from '@/types/capsule'

export const capsulesService = {
  async create(data: CapsuleCreate): Promise<Capsule> {
    const response = await api.post<Capsule>('/capsules/', data)
    return response.data
  },

  async getAll(skip = 0, limit = 100): Promise<Capsule[]> {
    const response = await api.get<Capsule[]>('/capsules/', {
      params: { skip, limit },
    })
    return response.data
  },

  async getById(id: number): Promise<Capsule> {
    const response = await api.get<Capsule>(`/capsules/${id}`)
    return response.data
  },

  async update(id: number, data: CapsuleUpdate): Promise<Capsule> {
    const response = await api.put<Capsule>(`/capsules/${id}`, data)
    return response.data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/capsules/${id}`)
  },

  async getPublic(skip = 0, limit = 100): Promise<Capsule[]> {
    const response = await api.get<Capsule[]>('/capsules/public', {
      params: { skip, limit },
    })
    return response.data
  },
}