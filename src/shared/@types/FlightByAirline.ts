interface Belt {
  pk: string;
  name: string;
  stream_url: string;
  type: string;
  url: string;
  status: boolean;
  created_at: string;
}

interface FlightInfo {
  pk: string;
  belt: Belt;
  airline_name: string;
  airline_image: string | null;
  flight_number: string;
  airport: string;
  airport_iata_code: string;
  flight_time: string;
  terminal: number;
  bags_count: number;
  bags: any[]; // Update `any` with a specific type if the bag objects have a defined structure
  class: string;
  makeup_belt: string;
  aodb_id: number;
  is_finished: boolean;
  status: string;
  bag_status: string;
  created_at: string;
}

export { FlightInfo };
