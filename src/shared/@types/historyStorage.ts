export type Flight = {
  pk?: string;
  airline_name?: string;
  airline_image?: string | null;
  flight_number?: string;
  airport?: string;
  airport_iata_code?: string;
  flight_time?: string;
  makeup_belt?: string;
  aodb_id?: number;
  status?: string;
  created_at?: string;
};

type BagHistory = {
  pk?: string;
  old_status?: string;
  new_status?: string;
  stage?: string;
  created_at?: string;
};

type UserRole = {
  id?: number;
  name?: string;
  guard_name?: string;
  created_at?: string;
  updated_at?: string;
  pivot?: {
    model_id?: number;
    role_id?: number;
    model_type?: string;
  };
};

type Permission = {
  id?: number;
  name?: string;
  guard_name?: string;
  created_at?: string;
  updated_at?: string;
  pivot?: {
    role_id?: number;
    permission_id?: number;
  };
};

type User = {
  pk?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  organization?: string;
  role?: UserRole;
  permissions?: Permission[];
  status?: boolean;
  created_at?: string;
};

export type Bag = {
  pk?: string;
  scan_time?: string;
  bag_tag_no?: string;
  bag_history?: BagHistory[];
  flight?: Flight;
  user?: User;
  status?: string;
  created_at?: string;
};

export type HistoryStorageData = {
  flight?: Flight[];
  bags?: Bag[];
  lostRequests?: [];
};
