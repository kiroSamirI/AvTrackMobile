import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

//TODO:  add type of response in shared/types
class AirlinesService {
  public static async getAllAirlines({
    name,
    page,
  }: {
    name?: string;
    page: number;
  }): Promise<[]> {
    try {
      const response = await httpClient.get("airlines", {
        params: { name: name ?? "", page: page ?? 1 },
      });
      return response.data;
    } catch (err) {
      Logger.error("AirlinesService", "getAllAirlines", { err });
      throw err;
    }
  }
}

export { AirlinesService };
