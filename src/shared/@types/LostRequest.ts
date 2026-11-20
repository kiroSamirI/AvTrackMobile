export interface LostRequestsApiResponse {
  code: string;
  message: string;
  type: string;
  data: ResponseData;
}

export interface ResponseData {
  data: FlightData[];
  pagination: Pagination;
  meta: Meta;
}

export interface FlightData {
  pk: string;
  flights_name: string;
  belt: number;
  bags: Bag[];
  created_at: string;
}

export interface Bag {
  pk: string;
  scan_time: string;
  bag_tag_no: string;
  flight: Flight;
  user: User;
  status: string;
  created_at: string;
}

interface Flight {
  pk: string;
  airline_name: string;
  airline_image: string;
  flight_number: string;
  airport: string;
  airport_iata_code: string;
  flight_time: string;
  makeup_belt: string;
  aodb_id: number;
  status: string;
  created_at: string;
}

interface User {
  pk: string;
  name: string;
  email: string;
  organization: string;
  role: Role;
  permissions: Permission[];
  status: boolean;
  created_at: string;
}

interface Role {
  id: number;
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
  pivot: Pivot;
}

interface Pivot {
  model_id: number;
  role_id: number;
  model_type: string;
}

interface Permission {
  id: number;
  name: string;
  guard_name: string;
  created_at: string;
  updated_at: string;
  pivot: PermissionPivot;
}

interface PermissionPivot {
  role_id: number;
  permission_id: number;
}

interface Pagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}

interface Meta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}
