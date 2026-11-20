import { encryptedStorage } from "utils/Storage/Storage";
import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

interface LoginParams {
  email?: string;
  password?: string;
  unique_id?: string;
}

// interface ResetPasswordParams {
//   password: string;
//   confirmPassword: string;
// }

// interface ChangePasswordParams {
//   oldPassword: string;
//   newPassword: string;
// }

// interface User {
//   translations: any[]; // You can replace 'any[]' with the correct type for translations
//   deletedAt: string | null;
//   id: number;
//   username: string;
//   password: string;
//   email: string;
//   status: string;
//   creationDate: string;
//   modificationDate: string;
// }

export interface LoginResponse {
  token: string;
}

class AuthService {
  public static async login(params?: LoginParams) {
    try {
      const response = await httpClient.post<any, LoginResponse>(
        "auth/login",
        params,
      );
      // console.log("$$$$$$$$", { response });
      encryptedStorage.set("token", JSON.stringify(response.token));
      return response;
    } catch (err) {
      Logger.error("AuthService", { err });
      throw err;
    }
  }
  //TODO: not implementes yet
  // public static resetPassword(params: ResetPasswordParams) {
  //   console.log({ params });
  // }

  // public static async changePassword(params: ChangePasswordParams) {
  //   try {
  //     const response = await httpClient.put(
  //       "/api/v1/auth/updatePassword",
  //       params,
  //     );
  //     return response;
  //   } catch (err) {
  //     console.log({ err: JSON.stringify(err) });
  //     throw err;
  //   }
  // }

  // public static async refreshToken() {
  //   try {
  //     const response = await httpClient.post("/api/v1/auth/refresh-token");
  //     encryptedStorage.set("token", JSON.stringify(response.data.access_token));
  //     encryptedStorage.set(
  //       "refresh_token",
  //       JSON.stringify(response.data.refresh_token),
  //     );
  //     return response;
  //   } catch (err) {
  //     console.log({ err });
  //     throw err;
  //   }
  // }

  public static get token() {
    const token = encryptedStorage?.getString("token");
    return token ? JSON.parse(token) : null;
  }

  public static get rToken() {
    const token = encryptedStorage?.getString("refresh_token");
    return token ? JSON.parse(token) : null;
  }

  public static isLoggedIn() {
    const token = encryptedStorage?.getString("token");
    return !!token;
  }
}

export default AuthService;
