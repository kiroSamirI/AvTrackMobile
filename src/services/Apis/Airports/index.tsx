import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

export type Terminal = {
  pk: string;
  name: string;
  name_en: string;
  name_fr: string;
  airport: string;
  status: boolean;
  created_at: string;
};

export type Airport = {
  pk: string;
  name: string;
  name_en: string;
  name_fr: string;
  iata_code: string;
  terminals: Terminal[];
  country: string;
  created_at: string;
};
export interface AirportsResponse {
  data: Airport[];
  pagination?: {
    total: number;
    currentPage: number;
    totalPages: number;
  };
}

class AirportsService {
  public static async getAllAirports({
    query,
    page = 1,
  }: {
    query?: string;
    page?: number;
  }): Promise<AirportsResponse> {
    try {
      const response = await httpClient.get("airports", {
        params: { search: query ?? "", page },
      });
      return {
        data: response.data?.data,
        pagination: response.data.pagination,
      };
    } catch (err) {
      Logger.error("AirportsService", "Error in getAllAirports:", err);
      throw err;
    }
  }
}

export { AirportsService };
