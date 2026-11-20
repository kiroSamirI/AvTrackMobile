import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { GetQRService } from "@services/Apis/qrGates";
import Logger from "utils/Logger";

export const getscanBelt = createAsyncThunk(
  `${ApiEndpoints.getQR}`,
  async (qrValue: string) => {
    try {
      const response = await GetQRService.getQR({ qrValue });
      Logger.debug("ScanBeltAction", response);
      return response;
    } catch (e) {
      Logger.debug("ScanBeltAction", e);
      throw e;
    }
  },
);
