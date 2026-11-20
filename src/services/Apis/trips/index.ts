import { httpClient } from "../ApiService/ApiService";
import {
  TripDetailsApiResponse,
  TripStatus,
  TripsApiResponse,
} from "shared/@types/Trip";
import Logger from "utils/Logger";

class TripsService {
  public static async getTrips(
    page: number = 1,
    carId?: string,
  ): Promise<TripsApiResponse> {
    try {
      const response = await httpClient.get("trips", {
        params: {
          page,
          ...(carId ? { car_id: carId } : {}),
        },
      });
      return response as unknown as TripsApiResponse;
    } catch (err) {
      Logger.error("TripsService", "getTrips", { err });
      throw err;
    }
  }

  public static async getTripById(
    pk: string,
  ): Promise<TripDetailsApiResponse> {
    try {
      const response = await httpClient.get(`trips/${pk}`);
      return response as unknown as TripDetailsApiResponse;
    } catch (err) {
      Logger.error("TripsService", "getTripById", { err });
      throw err;
    }
  }

  public static async updateTripStatus(
    pk: string,
    status: TripStatus,
  ): Promise<TripDetailsApiResponse> {
    try {
      const response = await httpClient.patch(`trips/${pk}`, { status });
      return response as unknown as TripDetailsApiResponse;
    } catch (err) {
      Logger.error("TripsService", "updateTripStatus", { err });
      throw err;
    }
  }

  public static async takeDeliveryRequest(
    deliveryRequestId: string,
  ): Promise<any> {
    try {
      const response = await httpClient.post(
        `take-delivery-request/${deliveryRequestId}`,
      );
      return response;
    } catch (err) {
      Logger.error("TripsService", "takeDeliveryRequest", { err });
      throw err;
    }
  }
}

export { TripsService };
