/* eslint-disable camelcase */
import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";
type BagData = {
  pk: string;
  bag_tag_no: string;
  scan_time: string;
  unidentified_bag_images: string[];
  created_at: string;
};
type CreateUniditinfiedBagApiResponse = {
  data: BagData;
};

class UnidentifiedBagsService {
  public static async getFlightsForUniditinfied({
    date,
    airportId,
    airlineId,
    query,
    page,
  }: {
    date: Date;
    airportId?: string;
    airlineId?: string;
    query?: string;
    page: number;
  }): Promise<[]> {
    try {
      const response = await httpClient.get("flight", {
        params: {
          airline_id: airlineId,
          airport_id: airportId,
          query,
          date_filter: date,
          page: page ?? 1,
        },
      });
      return response.data;
    } catch (err) {
      Logger.error("UnidentifiedBagsService", "getFlightsForUniditinfied", { err });
      throw err;
    }
  }

  public static async createUniditinfiedBag(
    data: FormData,
  ): Promise<CreateUniditinfiedBagApiResponse> {
    try {
      const response = await httpClient.post("unidentified-bags", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      Logger.info("UnidentifiedBagsService", "assignBagToFlight", { response });

      return response.data;
    } catch (err) {
      Logger.error("UnidentifiedBagsService", "assignBagToFlight", { err });
      throw err;
    }
  }
}

export { UnidentifiedBagsService };
