/* eslint-disable camelcase */
import { LostRequestsApiResponse } from "shared/@types/LostRequest";
import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";
import { nowInAppTz } from "utils/date";

//TODO:  add type of response in shared/types
class BagsService {
  public static async getBagsByStatusORByID({
    page,
    status,
    lost_request_id,
    bag_tag_no,
    pk,
  }: {
    page?: number;
    status?: string;
    lost_request_id?: string;
    bag_tag_no?: string;
    pk?: string;
  }): Promise<LostRequestsApiResponse[]> {
    try {
      const response = await httpClient.get("bags", {
        params: {
          status,
          page,
          lost_request_id,
          bag_tag_no,
          pk,
        },
      });
      Logger.info("BagsService", "getBagsByStatusORByID", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsService", "getBagsByStatusORByID", { err });
      throw err;
    }
  }

  public static async assignBagToFlight({
    bag_tag_no,
    flight_id,
    user_id,
    flight_date,
    beltName,
    status,
  }: {
    status?: string;
    flight_id?: string;
    bag_tag_no?: string;
    beltName?: string;
    flight_date?: string;
    user_id?: string;
  }): Promise<LostRequestsApiResponse[]> {
    try {
      const response = await httpClient.post("mobile/bags", {
        bag_tag_no,
        flight_id,
        user_id,
        belt: beltName,
        scan_time: nowInAppTz().toISOString(),
        status: "arrived",
      });
      Logger.info("BagsService", "assignBagToFlight", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsService", "assignBagToFlight", { err });
      throw err;
    }
  }

  public static async assignBagToUnloaded({
    bag_tag_no,
    flight_id,
  }: {
    status?: string;
    flight_id?: string;
    bag_tag_no?: string;
  }): Promise<LostRequestsApiResponse[]> {
    try {
      const response = await httpClient.post("mobile/bags", {
        bag_tag_no,
        flight_id,
        status: "unloaded",
      });
      Logger.info("BagsService", "assignBagToUnloaded", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsService", "assignBagToUnloaded", { err });
      throw err;
    }
  }

  public static async getStoreBagDetails({ bagId }: { bagId?: string }) {
    try {
      const response = await httpClient.get(`store-bags/${bagId}`);
      Logger.info("BagsService", "getStoreBagDetails", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsService", "getStoreBagDetails", { err });
      throw err;
    }
  }

  public static async getBagDetails({ bagId }: { bagId?: string }) {
    try {
      const response = await httpClient.get(`bags/${bagId}`);
      Logger.info("BagsService", "getBagDetails", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsService", "getBagDetails", { err });
      throw err;
    }
  }

  public static async bagsUpdateStatus({
    bagId,
    status,
    passengerName,
    organization,
  }: {
    bagId: string;
    status: string;
    organization?: string;
    passengerName?: string;
  }): Promise<any> {
    try {
      const response = await httpClient.put(
        `mobile/bags-update-status/${bagId}`,
        {
          status,
          organization,
          passenger_name: passengerName,
        },
      );
      Logger.info("BagsService", "bagsUpdateStatus", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsService", "bagsUpdateStatus", { err });
      throw err;
    }
  }
}

export { BagsService };
