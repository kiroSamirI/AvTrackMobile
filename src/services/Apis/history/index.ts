/* eslint-disable camelcase */
import { LostRequestsApiResponse } from "shared/@types/LostRequest";
import { httpClient } from "../ApiService/ApiService";
import { Bag, Flight } from "shared/@types/Flight";
import Logger from "utils/Logger";
import { dateFilterForApi } from "utils/date";

//TODO:  add type of response in shared/types
class HistoryFilterStorageService {
  public static async getAllHistory({
    createdAt,
    page,
  }: {
    page: number;
    createdAt: Date;
  }): Promise<any> {
    try {
      const response = await httpClient.get("history", {
        params: {
          created_at: createdAt ? dateFilterForApi(createdAt) : undefined,
          page,
          bags: 1,
        },
      });

      Logger.info("HistoryService", "getAllHistory", { response });
      return response;
    } catch (err) {
      Logger.error("HistoryService", "getAllHistory", { err });
      throw err;
    }
  }
  public static async getAllHistoryWithTypes({
    createdAt,
    page,
    type,
    query,
  }: {
    page: number;
    createdAt: Date;
    type: string;
    query: string;
  }): Promise<any> {
    try {
      const isbag = type === "BAGS";
      const isRush = type === "LOSTREQUEST";
      const isFlight = type === "FLIGHT";
      const response = await httpClient.get("history", {
        params: {
          created_at: dateFilterForApi(createdAt),
          page,
          query,
          ...(isbag && { bags: 1 }),
          ...(isRush && { lostRequests: 1 }),
          ...(isFlight && { flights: 1 }),
        },
      });

      Logger.info("HistoryService", "getAllHistory", { response });
      return response;
    } catch (err) {
      Logger.error("HistoryService", "getAllHistory", { err });
      throw err;
    }
  }

  public static async getUserBeltHistory({
    page,
    type,
    query,
  }: {
    page: number;
    type: string;
    query: string;
  }): Promise<{
    lostRequests: LostRequestsApiResponse[];
    flights: Flight[];
    bags: Bag[];
  }> {
    try {
      const isBag = type.includes("BAGS");
      const isRush = type.includes("LOSTREQUEST");
      const isFlight = type.includes("FLIGHT");
      const response = await httpClient.get<
        any,
        {
          lostRequests: LostRequestsApiResponse[];
          flights: Flight[];
          bags: Bag[];
        }
      >("history", {
        params: {
          page,
          query,
          ...(isBag && { bags: 1 }),
          ...(isRush && { lostRequests: 1 }),
          ...(isFlight && { flights: 1 }),
        },
      });

      Logger.info("HistoryService", "getAllHistory", { response });
      return response;
    } catch (err) {
      Logger.error("HistoryService", "getAllHistory", { err });
      throw err;
    }
  }
}

export { HistoryFilterStorageService };
