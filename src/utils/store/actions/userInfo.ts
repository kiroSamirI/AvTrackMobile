import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { UserInfoService } from "@services/Apis/userInfo";
import { User } from "shared/@types/User";
import Logger from "utils/Logger";

export const getAllUserInfo = createAsyncThunk(
  `${ApiEndpoints.me}`,
  async (): Promise<User> => {
    const response = await UserInfoService.getAllUserInfo();
    Logger.debug("UserInfoAction", "User info fetched", response);
    return response;
  },
);
