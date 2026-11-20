import { Bag, Flight } from "./Flight";

export interface BagResult extends Bag {
  flight: Flight;
}

export interface FlightsBagsSearch {
  bags: BagResult[];
  flight: Flight[];
}
