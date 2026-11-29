/* eslint-disable camelcase */
import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";
export interface QrBody {
  qrValue: string;
}

interface CreateLostRequestData {
  pk: string;
  flights_name: string;
  type: string;
  belt: string;
  bags: [];
  created_at: string;
}

interface Data {
  pk: string;
  type: string;
  code: string;
  message: string;
  data: CreateLostRequestData;
}

export interface CreateLostApiResponse {
  data: Data;
}

interface LostRequestsAssignParams {
  bagTagNumber: string;
  lostRequestNumber: string;
  isMisrouted?: boolean;
  airportId?: string;
  flightId?: string;
  airlineId?: string;
  originalAirline?: string;
  originalFlight?: string;
}

interface GetHistoryParams {
  query?: string;
  page?: number;
}
//TODO:  add type of response in shared/types
class LostRequestService {
  public static async createLostRequest(): Promise<CreateLostApiResponse> {
    try {
      const response = await httpClient.post("lost-requests");
      Logger.info("LostRequestsService", "createLostRequest", { response: response.data });
      return response.data;
    } catch (err) {
      Logger.error("LostRequestsService", "createLostRequest", { err });
      throw err;
    }
  }

  public static async lostRequestsAssign(
    params?: LostRequestsAssignParams,
  ): Promise<CreateLostApiResponse> {
    try {
      Logger.debug("LostRequestsService", { params });
      const response = await httpClient.post("lost-requests-assign", {
        lost_request_id: params?.lostRequestNumber,
        bag_tags_numbers: [params?.bagTagNumber],
        is_misrouted: params?.isMisrouted ?? false,
        airport_id: params?.airportId,
        flight_id: params?.flightId,
        airline_id: params?.airlineId,
        original_airline: params?.originalAirline,
        original_flight: params?.originalFlight,
      });
      Logger.debug("LostRequestsService", "lostRequestsAssign", {
        response: response.data,
      });
      return response.data;
    } catch (err) {
      Logger.error("LostRequestsService", "lostRequestsAssign", { err });
      throw err;
    }
  }

  public static async getHistory(
    params?: GetHistoryParams,
  ): Promise<CreateLostApiResponse> {
    try {
      const response = await httpClient.get("lost-requests", {
        params: {
          query: params?.query,
          page: params?.page,
        },
      });
      Logger.info("LostRequestsService", "getHistory", { response });

      return response.data;
    } catch (err) {
      Logger.error("LostRequestsService", "getHistory", { err });
      throw err;
    }
  }

  public static async deleteLostRequest(
    lostRequestNumber: string,
  ): Promise<CreateLostApiResponse> {
    try {
      const response = await httpClient.get(
        `lost-requests/${lostRequestNumber}`,
      );
      Logger.info("LostRequestsService", "deleteLostRequest", { response });

      return response.data;
    } catch (err) {
      Logger.error("LostRequestsService", "deleteLostRequest", { err });
      throw err;
    }
  }

  public static async assignNotExistedBagAsRush({
    bagTagNo,
    flightId,
    lostRequestId,
    airline,
    isMisrouted,
    airportId,
    originalAirline,
    originalFlight,
  }: {
    bagTagNo?: string;
    flightId?: string;
    lostRequestId?: string;
    airline?: string;
    isMisrouted?: boolean;
    airportId?: string;
    originalAirline?: string;
    originalFlight?: string;
  }) {
    try {
      Logger.debug("LostRequestsService", originalAirline, originalFlight);
      const response = await httpClient.post("mobile/bags-assign-rush", null, {
        params: {
          bag_tag_no: bagTagNo,
          flight_id: flightId,
          lost_request_id: lostRequestId,
          airline_id: airline,
          is_misrouted: isMisrouted,
          airport_id: airportId,
          original_airline: originalAirline,
          original_flight: originalFlight,
        },
      });
      Logger.info("LostRequestsService", "assignNotExistedBagAsRush", { response });

      return response.data;
    } catch (err) {
      Logger.error("LostRequestsService", "assignNotExistedBagAsRush", { err });
      return Promise.reject(err);
    }
  }
}

export { LostRequestService };
