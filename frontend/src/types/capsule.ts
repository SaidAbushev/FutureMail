export enum CapsuleStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export interface Capsule {
  id: number
  user_id: number
  title: string
  content: string
  recipient_email: string
  recipient_name?: string
  scheduled_at: string
  delivered_at?: string
  status: CapsuleStatus
  is_public: boolean
  created_at: string
  updated_at: string
}

export interface CapsuleCreate {
  title: string
  content: string
  recipient_email: string
  recipient_name?: string
  scheduled_at: string
  is_public?: boolean
}

export interface CapsuleUpdate {
  title?: string
  content?: string
  recipient_email?: string
  recipient_name?: string
  scheduled_at?: string
  is_public?: boolean
  status?: CapsuleStatus
}