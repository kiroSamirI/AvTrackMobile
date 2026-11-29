/* eslint-disable camelcase */
import { StoreBags } from "shared/@types/StoreBags";
import { httpClient } from "../ApiService/ApiService";
import { Store, StoreDetails } from "shared/@types/Store";
import { formatDate } from "./helper";
import Logger from "utils/Logger";

//TODO:  add type of response in shared/types
class StoreService {
  public static async getStoreBags({
    storeId,
    page,
    areaId,
    query,
  }: {
    storeId?: string;
    page: number;
    areaId?: string;
    query?: string;
  }): Promise<StoreBags[]> {
    try {
      const response = await httpClient.get("store-bags", {
        params: {
          status: "IN_STORE,LONG_LEAD",
          store_id: storeId,
          area_id: areaId,
          page,
          query,
        },
      });
      Logger.info("StoreService", "getStoreBags", { response });

      return response.data.data;
    } catch (err) {
      Logger.error("StoreService", "getStoreBags", { err });
      throw err;
    }
  }

  public static async getStoreData({
    storeId,
  }: {
    storeId: string;
  }): Promise<Store> {
    try {
      const response = await httpClient.get(`stores/${storeId}`, {
        params: { status: "IN_STORE,LONG_LEAD" },
      });
      Logger.info("StoreService", "getStoreById", { response });

      return response.data;
    } catch (err) {
      Logger.error("StoreService", "getStoreById", { err });
      throw err;
    }
  }

  public static async getStoreSectionDetails({
    sectionId,
    page,
  }: {
    sectionId: string;
    page: number;
  }): Promise<StoreDetails[]> {
    try {
      const response = await httpClient.get("store-bags", {
        params: {
          // eslint-disable-next-line camelcase
          store_id: sectionId,
          page,
        },
      });
      Logger.info("StoreService", "getStoreDetails", { response });

      return response.data;
    } catch (err) {
      Logger.error("StoreService", "getStoreDetails", { err });
      throw err;
    }
  }

  public static async addBagToStore({
    sectionId,
    page,
  }: {
    sectionId: string;
    page: number;
  }): Promise<StoreDetails[]> {
    try {
      const response = await httpClient.get("store-bags", {
        params: {
          // eslint-disable-next-line camelcase
          store_id: sectionId,
          page,
        },
      });
      Logger.info("StoreService", "getStoreDetails", { response });

      return response.data;
    } catch (err) {
      Logger.error("StoreService", "getStoreDetails", { err });
      throw err;
    }
  }

  public static async addBagToSection({
    bagId,
    areaId,
    status,
  }: {
    sectionId?: string;
    bagId?: string;
    areaId?: string;
    storeTransactionId?: string;
    status?: string;
  }): Promise<StoreDetails[]> {
    try {
      const response = await httpClient.post("store-bags", {
        // eslint-disable-next-line camelcase
        // store_id: sectionId,
        bag_tag_no: bagId,
        area_id: areaId,
        // store_transaction_id: storeTransactionId,
        status,
        time_in: formatDate(),
      });
      Logger.info("StoreService", "getStoreDetails", { response });

      return response.data;
    } catch (err) {
      Logger.error("StoreService", "getStoreDetails", { err });
      throw err;
    }
  }

  public static async reStoreBag({ bagTagNo }: { bagTagNo: string }) {
    try {
      const response = await httpClient.post("mobile/bags-re-store", {
        bag_tag_no: bagTagNo,
      });
      Logger.info("StoreService", "reStoreBag", { response });
      return response.data;
    } catch (err) {
      Logger.error("StoreService", "reStoreBag", { err });
      throw err;
    }
  }

  public static async intakeBag({
    bagTagNo,
    areaId,
    status,
    flightId,
    airlineId,
  }: {
    bagTagNo: string;
    areaId?: string;
    status?: string;
    flightId?: string;
    airlineId?: string;
  }) {
    try {
      return await this.addBagToSection({
        bagId: bagTagNo,
        areaId,
        status,
      });
    } catch (err: any) {
      if ((err?.status === 300 || err?.status === 305) && flightId) {
        return await this.addNotExistedBagToSection({
          bagTagNo,
          areaId,
          flightId,
          airline: airlineId,
        });
      }
      throw err;
    }
  }

  public static async addNotExistedBagToSection({
    bagTagNo,
    areaId,
    flightId,
    airline,
  }: {
    bagTagNo?: string;
    areaId?: string;
    flightId?: string;
    airline?: string;
  }) {
    try {
      const response = await httpClient.post("mobile/bags-assign-stores", {
        // eslint-disable-next-line camelcase
        bag_tag_no: bagTagNo,
        area_id: areaId,
        airline_id: airline,
        flight_id: flightId,
      });
      Logger.info("StoreService", "addNotExistedBagToSection", { response });

      return response.data;
    } catch (err) {
      Logger.error("StoreService", "addNotExistedBagToSection", { err });
      throw err;
    }
  }
}

export { StoreService };
