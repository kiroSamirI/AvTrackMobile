export interface User {
  pk?: string;
  name?: string;
  email?: string;
  organization?: string;
  role?: Role[];
  permissions?: Permission[];
  status?: boolean;
  created_at?: string;
}

export interface Role {
  pk: number;
  name: string;
  can_delete: 0 | 1;
}

export interface RolePivot {
  model_id: number;
  role_id: number;
  model_type: string;
}

export interface Permission {
  id: number;
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
  pivot: PermissionPivot;
}

export interface PermissionPivot {
  role_id: number;
  permission_id: number;
}
