export interface Store {
  pk: string;
  name: string;
  location: string;
  capacity: number;
  terminal: Terminal;
  areas: Area[];
  bags_count: number;
  status: boolean;
  url: string | null;
  created_at: string;
}

export interface Terminal {
  pk: string;
  name: string;
  airport: string;
  status: boolean;
  created_at: string;
}

export interface Area {
  pk: string;
  name: string;
  capacity: number;
  bags_count: number;
  status: boolean;
  created_at: string;
  url: string | null;
}

interface Flight {
  pk: string;
  airline_name: string;
  airline_image: string | null;
  flight_number: string;
  airport: string;
  airport_iata_code: string;
  flight_time: string;
  makeup_belt: string;
  aodb_id: number;
  status: string | null;
  created_at: string;
}

interface User {
  pk: string;
  name: string;
  email: string;
  organization: string;
  role: string | null;
  permissions: string[];
  status: boolean;
  created_at: string;
}

interface Bag {
  pk: string;
  scan_time: string;
  bag_tag_no: string;
  flight: Flight;
  user: User;
  status: string;
  created_at: string;
}

export interface StoreDetails {
  pk: string;
  area: Area;
  store_name: string | null;
  time_in_store: number;
  bag: Bag;
  time_in: string;
  time_out: string | null;
  status: string;
  created_at: string;
}
