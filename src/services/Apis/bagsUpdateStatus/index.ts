import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

//TODO:  add type of response in shared/types
class IssuesService {
  public static async bagsUpdateStatus({
    bagId,
    status,
  }: {
    bagId: string;
    status: string;
  }): Promise<[]> {
    try {
      const response = await httpClient.put(
        `mobile/bags-update-status/${bagId}`,
        { status },
      );
      Logger.info("BagsUpdateStatusService", "bagsUpdateStatus", { response });

      return response.data;
    } catch (err) {
      Logger.error("BagsUpdateStatusService", "bagsUpdateStatus", { err });
      throw err;
    }
  }
}

export { IssuesService };
