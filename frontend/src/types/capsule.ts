export enum CapsuleState {
  INVITATION = 'invitation',
  MESSAGE_COLLECTION = 'message_collection',
  DEPOSIT_COLLECTION = 'deposit_collection',
  SEALED = 'sealed',
  OPENED = 'opened',
  CANCELLED = 'cancelled',
}

export interface Capsule {
  id: number
  title: string
  description?: string
  created_by: number
  admin_user_id: number
  threshold_k: number
  participants_count: number
  open_at?: string
  open_at_enabled: boolean
  state: CapsuleState
  version: number
  created_at: string
  updated_at: string
  opened_at?: string
}

export interface CapsuleCreate {
  title: string
  description?: string
  threshold_k: number
  open_at?: string
  open_at_enabled?: boolean
}

export interface CapsuleUpdate {
  title?: string
  description?: string
  threshold_k?: number
  open_at?: string
  open_at_enabled?: boolean
}

export interface Participant {
  id: number
  capsule_id: number
  user_id: number
  user_email: string
  role: string
  invite_status: string
  joined_at?: string
}

export interface CapsuleMessage {
  id: number
  capsule_id: number
  participant_id: number
  ciphertext: string
  nonce: string
  aad?: string
  created_at: string
  locked_at?: string
}

export interface Deposit {
  id: number
  capsule_id: number
  participant_id: number
  description?: string
  latitude?: number
  longitude?: number
  locked_at?: string
}

export interface UnlockStatus {
  threshold_k: number
  valid_submissions: number
  is_ready: boolean
}

export interface MessageStatus {
  total_participants: number
  messages_submitted: number
  is_complete: boolean
}

export interface AuditLogEntry {
  id: number
  capsule_id: number
  actor_user_id: number
  action: string
  payload?: Record<string, unknown>
  created_at: string
}