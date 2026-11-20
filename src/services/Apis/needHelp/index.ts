import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";
export interface NeedHelpBody {
  Username?: string;
  details?: string;
  issueId?: number;
}
//TODO:  add type of response in shared/types
class NeedHelpService {
  public static async getAllNeedHelp(needHelpBody: NeedHelpBody): Promise<[]> {
    try {
      const response = await httpClient.post("issues-create", {
        email: needHelpBody.Username,
        description: needHelpBody.details,
        // eslint-disable-next-line camelcase
        issue_type_id: 1,
        status: "open",
      });
      Logger.info("NeedHelpService", "getAllNeedHelp", { response });
      return response.data;
    } catch (err) {
      Logger.error("NeedHelpService", "getAllNeedHelp", { err });
      throw err;
    }
  }
}

export { NeedHelpService };
