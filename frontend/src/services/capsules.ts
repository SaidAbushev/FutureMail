import api from './api'
import {
  Capsule,
  CapsuleCreate,
  CapsuleUpdate,
  CapsuleMessage,
  CapsuleState,
  Deposit,
  MessageStatus,
  Participant,
  UnlockStatus,
  AuditLogEntry,
} from '@/types/capsule'

export const capsulesService = {
  // Capsule CRUD
  async create(data: CapsuleCreate): Promise<Capsule> {
    const response = await api.post<Capsule>('/capsules/', data)
    return response.data
  },

  async getAll(skip = 0, limit = 100): Promise<Capsule[]> {
    const response = await api.get<Capsule[]>('/capsules/', { params: { skip, limit } })
    return response.data
  },

  async getById(id: number): Promise<Capsule> {
    const response = await api.get<Capsule>(`/capsules/${id}`)
    return response.data
  },

  async update(id: number, data: CapsuleUpdate): Promise<Capsule> {
    const response = await api.patch<Capsule>(`/capsules/${id}`, data)
    return response.data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/capsules/${id}`)
  },

  async transition(id: number, targetState: CapsuleState): Promise<Capsule> {
    const response = await api.post<Capsule>(`/capsules/${id}/transition`, {
      target_state: targetState,
    })
    return response.data
  },

  // Participants
  async addParticipant(capsuleId: number, email: string): Promise<Participant> {
    const response = await api.post<Participant>(`/capsules/${capsuleId}/participants`, {
      user_email: email,
    })
    return response.data
  },

  async getParticipants(capsuleId: number): Promise<Participant[]> {
    const response = await api.get<Participant[]>(`/capsules/${capsuleId}/participants`)
    return response.data
  },

  async removeParticipant(capsuleId: number, userId: number): Promise<void> {
    await api.delete(`/capsules/${capsuleId}/participants/${userId}`)
  },

  // Invitations
  async acceptInvite(capsuleId: number): Promise<void> {
    await api.post(`/capsules/${capsuleId}/invite/accept`)
  },

  async declineInvite(capsuleId: number): Promise<void> {
    await api.post(`/capsules/${capsuleId}/invite/decline`)
  },

  // Messages
  async submitMessage(capsuleId: number, ciphertext: string, nonce: string, aad?: string): Promise<CapsuleMessage> {
    const response = await api.post<CapsuleMessage>(`/capsules/${capsuleId}/message`, {
      ciphertext, nonce, aad,
    })
    return response.data
  },

  async getMessageStatus(capsuleId: number): Promise<MessageStatus> {
    const response = await api.get<MessageStatus>(`/capsules/${capsuleId}/message/status`)
    return response.data
  },

  async getMessages(capsuleId: number): Promise<CapsuleMessage[]> {
    const response = await api.get<CapsuleMessage[]>(`/capsules/${capsuleId}/messages`)
    return response.data
  },

  // Secret Shares
  async submitSecretShare(capsuleId: number, data: {
    share_encrypted: string
    salt: string
    kdf_params?: string
    nonce: string
  }): Promise<void> {
    await api.post(`/capsules/${capsuleId}/secret-share`, data)
  },

  // Deposits
  async submitDeposit(capsuleId: number, data: {
    description?: string
    latitude?: number
    longitude?: number
  }): Promise<Deposit> {
    const response = await api.post<Deposit>(`/capsules/${capsuleId}/deposit`, data)
    return response.data
  },

  async getDeposits(capsuleId: number): Promise<Deposit[]> {
    const response = await api.get<Deposit[]>(`/capsules/${capsuleId}/deposits`)
    return response.data
  },

  // Unlock
  async submitUnlockSecret(capsuleId: number, secret: string): Promise<void> {
    await api.post(`/capsules/${capsuleId}/unlock/submit`, { capsule_secret: secret })
  },

  async getUnlockStatus(capsuleId: number): Promise<UnlockStatus> {
    const response = await api.get<UnlockStatus>(`/capsules/${capsuleId}/unlock/status`)
    return response.data
  },

  async openCapsule(capsuleId: number): Promise<void> {
    await api.post(`/capsules/${capsuleId}/unlock/open`)
  },

  // Audit
  async getAuditLog(capsuleId: number): Promise<AuditLogEntry[]> {
    const response = await api.get<AuditLogEntry[]>(`/capsules/${capsuleId}/audit`)
    return response.data
  },
}