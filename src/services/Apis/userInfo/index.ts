import { User } from "shared/@types/User";
import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

//TODO:  add type of response in shared/types
class UserInfoService {
  public static async getAllUserInfo(): Promise<User> {
    try {
      const response = await httpClient.get<any, { data: User }>("auth/me");
      return response.data;
    } catch (err) {
      Logger.error("UserInfoService", "getAllUserInfo", { err });
      throw err;
    }
  }
}

export { UserInfoService };
