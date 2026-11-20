export interface TripTerminal {
  pk: string;
  name: string;
  name_en: string;
  name_fr: string;
  airport: string;
  status: boolean;
  created_at: string;
}

export interface TripAirport {
  pk: string;
  name: string;
  name_en: string;
  name_fr: string;
  iata_code: string;
  terminals: TripTerminal[];
  country: string;
  created_at: string;
}

export interface TripDriverRole {
  pk: number;
  name: string;
  can_delete: number;
}

export interface TripDriver {
  pk: string;
  name: string;
  first_name: string;
  last_name: string | null;
  user_type: string;
  device_type: string;
  airline_ids: string[];
  email: string;
  organization: string;
  role: TripDriverRole[];
  permissions: string[];
  status: boolean;
  created_at: string;
}

export interface TripCar {
  pk: string;
  name: string;
  model: string;
  capacity: number;
  airport: TripAirport;
  created_at: string;
}

export interface TripArea {
  pk: string;
  name: string;
  name_en: string;
  name_ar: string;
  created_at: string;
}

export interface TripAirline {
  pk: string;
  name: string;
  name_en: string;
  name_fr: string;
  iata_code: string;
  three_digit_code: string;
  ground_handler: string;
  url: string;
  country: string;
  status: boolean;
  created_at: string;
}

export interface TripBag {
  pk: string;
  scan_time: string;
  bag_tag_no: string;
  status: string;
  bag_tag_url: string | null;
  created_at: string;
}

export interface TripDeliveryRequest {
  pk: string;
  airport: TripAirport[];
  from_area: TripArea[];
  airline: TripAirline[];
  flight_date: string;
  flight_time: string;
  first_name: string;
  last_name: string;
  country: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  item_count: number;
  type: string;
  longitude: number;
  latitude: number;
  status: string;
  created_at: string;
  bags: TripBag[];
}

export type TripStatus = "pending" | "Started" | "Finished";

export interface Trip {
  pk: string;
  driver: TripDriver;
  from_date: string | null;
  to_date: string | null;
  car: TripCar;
  status: TripStatus;
  notes: string;
  delivery_requests: TripDeliveryRequest[];
  created_at: string;
}

export interface TripPagination {
  total: number;
  count: number;
  per_page: number;
  current_page: number;
  total_pages: number;
}

export interface TripsApiResponse {
  code: string;
  message: string;
  type: string;
  data: {
    data: Trip[];
    pagination: TripPagination;
    meta: {
      current_page: number;
      from: number;
      last_page: number;
      per_page: number;
      to: number;
      total: number;
    };
  };
}

export interface TripDetailsApiResponse {
  code: string;
  message: string;
  type: string;
  data: Trip;
}
