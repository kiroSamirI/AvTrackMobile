/* eslint-disable camelcase */
import { Flight } from "shared/@types/Flight";
import { httpClient } from "../ApiService/ApiService";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import { Airline } from "shared/@types/Airline";
import Logger from "utils/Logger";
import { dateFilterForApi } from "utils/date";

//TODO:  add type of response in shared/types
class FlightsService {
  public static async getArrivedFlights({
    page,
    belt,
  }: {
    page: number;
    belt: string;
  }): Promise<{ data: Flight[]; pagination: { total: number } }> {
    try {
      const response = await httpClient.get("flight", {
        params: {
          status: "arrived",
          page,
          belt,
        },
      });
      Logger.info("FlightsService", "getArrivedFlights", { response });

      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    } catch (err) {
      Logger.error("FlightsService", "getArrivedFlights", { err });
      throw err;
    }
  }

  public static async getNotArrivedFlights({
    page,
    belt,
  }: {
    page: number;
    belt: string;
  }): Promise<{ data: Flight[]; pagination: { total: number } }> {
    try {
      const response = await httpClient.get("flight", {
        params: {
          status: "not_arrived",
          page,
          belt,
        },
      });
      Logger.info("FlightsService", "getNotArrivedFlights", { response });
      return {
        data: response.data.data,
        pagination: response.data.pagination,
      };
    } catch (err) {
      Logger.error("FlightsService", "getNotArrivedFlights", { err });
      throw err;
    }
  }

  public static async getFlightDetails({
    flightPk,
  }: {
    flightPk: string;
  }): Promise<Flight> {
    try {
      const response = await httpClient.get<any, { data: Flight }>(
        `flight/${flightPk}`,
      );
      Logger.info("FlightsService", "getFlightDetails", { response });
      return response.data;
    } catch (err) {
      Logger.error("FlightsService", "getFlightDetails", { err });
      throw err;
    }
  }

  public static async getAirline({
    airlineId,
  }: {
    airlineId: string;
  }): Promise<Airline> {
    try {
      const response = await httpClient.get<Airline>(`airlines/${airlineId}`);
      Logger.info("FlightsService", "getAirline", { response });
      return response.data;
    } catch (err) {
      Logger.error("FlightsService", "getAirline", { err });
      throw err;
    }
  }

  public static async getAirLineFlights({
    airlineId,
    date,
  }: {
    airlineId: string;
    date?: Date;
  }): Promise<Flight[]> {
    try {
      const response = await httpClient.get("flight", {
        params: {
          airline_id: airlineId,
          date_filter: date ? dateFilterForApi(date) : undefined,
        },
      });
      Logger.info("FlightsService", "getAirLineFlights", { response });
      return response.data;
    } catch (err) {
      Logger.error("FlightsService", "getAirLineFlights", { err });
      throw err;
    }
  }

  public static async getFlightBags({
    flight_id,
    bag_tag_no,
    page,
  }: {
    flight_id: string;
    bag_tag_no: string;
    page: number;
  }): Promise<BagResult[]> {
    try {
      const response = await httpClient.get("bags", {
        params: {
          flight_id,
          bag_tag_no,
          page,
        },
      });
      Logger.info("FlightsService", "getFlightBags", { response });

      return response.data.data;
    } catch (err) {
      Logger.error("FlightsService", "getFlightBags", { err });
      throw err;
    }
  }
}

export { FlightsService };
