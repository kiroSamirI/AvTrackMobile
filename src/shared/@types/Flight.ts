export enum BagStatus {
  "DELIVERED",
  "RUSH",
}

export interface BagHistory {
  created_at: string;
  new_status: string;
  old_status: string;
  pk: string;
  stage: string;
}

// export interface Bag {
//   pk: string;
//   scan_time: string;
//   bag_tag_no: string;
//   status: string;
//   created_at: string;
//   bag_tag_url?: string;
//   bag_history: BagHistory[];
// }

export interface BagData {
  pk: string;
  scan_time: string;
  bag_tag_no: string;
  bag_history: any[];
  flight: Flight;
  bag_tag_url: string;
  user: User;
  status: string;
  unloaded_data: UnloadedData;
  created_at: string;
}

export interface Flight {
  pk: string;
  airline_name: string;
  airline_image: string;
  flight_number: string;
  airport: string;
  airport_iata_code: string;
  flight_time: string;
  makeup_belt: string;
  aodb_id: number;
  status: string | null;
  created_at: string;
}

export interface User {
  pk: string;
  name: string;
  first_name: string;
  last_name: string;
  email: string;
  organization: string | null;
  role: Role[];
  permissions: any[];
  status: boolean;
  created_at: string;
}

export interface Role {
  pk: number;
  name: string;
  can_delete: number;
}

export interface UnloadedData {
  pk: string;
  passenger_name: string;
  passenger_phone: string;
  passenger_email: string;
  airpoter_name: string;
  airpoter_phone: string;
  item_count: number;
  item_description: string;
  images: Image[];
  bag: Bag;
  created_at: string;
}

export interface Image {
  id: number;
  url: string;
  name: string;
  size: number;
  mime_type: string;
}

export interface Bag {
  pk: string;
  scan_time: string;
  bag_tag_no: string;
  status: string;
  bag_tag_url: string;
  created_at: string;
}

export interface Flight {
  pk: string;
  airline_name: string;
  airline_image: string;
  flight_number: string;
  flights_name?: string;
  airport: string;
  airport_iata_code: string;
  flight_time: string;
  terminal: number;
  bags_count: number;
  bags: Bag[];
  class: string | null;
  makeup_belt: string;
  aodb_id: number;
  status: string | null;
  is_finished: boolean;
  created_at: string;
}
