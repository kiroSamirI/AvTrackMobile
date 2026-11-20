/* eslint-disable camelcase */
import { Flight } from "shared/@types/Flight";
import { httpClient } from "../ApiService/ApiService";
import { FlightsBagsSearch } from "shared/@types/FlightsBagsSearch";
import Logger from "utils/Logger";

//TODO:  add type of response in shared/types
class SearchService {
  public static async flightsBagsSearch({
    page,
    belt,
    query,
  }: {
    page: number;
    belt: string;
    query: string;
  }): Promise<FlightsBagsSearch> {
    try {
      const response = await httpClient.get<any, FlightsBagsSearch>(
        "flight-bag-search",
        {
          params: {
            page,
            belt,
            query,
          },
        },
      );
      Logger.info("SearchService", "flightsBagsSearch", { response });

      return response;
    } catch (err) {
      Logger.error("SearchService", "flightsBagsSearch", { err });
      throw err;
    }
  }

  public static async unloadedFlightsSearch({
    page,
    query,
  }: {
    page: number;
    query: string;
  }): Promise<{ data: Flight[]; pagination: { total: number } }> {
    try {
      const response = await httpClient.get<
        any,
        {
          code: number;
          message: string;
          type: string;
          data: { data: Flight[]; pagination: { total: number } };
        }
      >("flight", {
        params: {
          page,
          filter_key: "unloaded",
          query,
        },
      });
      Logger.info("SearchService", "unloadedFlightsSearch", { response });

      return response.data;
    } catch (err) {
      Logger.error("SearchService", "unloadedFlightsSearch", { err });
      throw err;
    }
  }
}

export { SearchService };
