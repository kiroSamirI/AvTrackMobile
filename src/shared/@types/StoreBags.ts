import { BagResult } from "./FlightsBagsSearch";

export interface StoreBags {
  pk: string;
  area: Area;
  store_name: string | null;
  bags_count: number;
  time_in_store: number;
  bag: BagResult;
  time_in: string;
  time_out: string | null;
  status: string;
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
