// interface Role {
//   id: number;
//   name: string;
//   guard_name: string;
//   created_at: string;
//   updated_at: string;
//   pivot: {
//     model_id: number;
//     role_id: number;
//     model_type: string;
//   };
// }

// export interface Permission {
//   id: number;
//   name: string;
//   guard_name: string;
//   created_at: string;
//   updated_at: string;
//   pivot: {
//     role_id: number;
//     permission_id: number;
//   };
// }

// export interface User {
//   data: {
//     pk: string;
//     name: string;
//     email: string;
//     organization: string;
//     role: Role;
//     permissions: Permission[];
//     status: boolean;
//     created_at: string;
//   };
// }
interface Terminal {
  pk: string;
  name: string;
  airport: string;
  status: boolean;
  created_at: string;
}

export interface Belt {
  userBelt?: null;
  pk?: string;
  type?: string;
  qr_code?: string;
  qr_for?: {
    pk?: string;
    name?: string;
    location?: string;
    capacity?: number;
    terminal?: Terminal;
    areas?: []; // Replace `any` with the specific type if you have more details about the areas
    status?: boolean;
    url?: string;
    created_at?: string;
  };
}
