import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

//TODO:  add type of response in shared/types
class IssuesService {
  public static async getAllIssues(): Promise<[]> {
    try {
      const response = await httpClient.get("issues");
      return response.data;
    } catch (err) {
      Logger.error("IssuesService", "getAllIssues", { err });
      throw err;
    }
  }
}

export { IssuesService };
