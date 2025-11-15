export type UserRole = 'admin' | 'user'

export type Organisation = {
  id: string
  name: string
  created_at: string
  updated_at: string
}

export type User = {
  id: string
  email: string
  full_name: string
  organisation_id: string
  role: UserRole
  created_at: string
  updated_at: string
}

export type AuditLog = {
  id: string
  organisation_id: string
  user_id: string | null
  action: string
  entity_type: string | null
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

