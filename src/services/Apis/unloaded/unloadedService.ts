import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

export class UnloadedService {
  public static async addNewUnloadedAndLeftBehindBag(data: FormData) {
    try {
      const response = await httpClient.post("unloaded-bags", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (err) {
      Logger.error("UnloadedService", "getUnloadedData", { err });
      throw err;
    }
  }
}
