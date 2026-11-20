import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { HistoryFilterStorageService } from "@services/Apis/history";
import Logger from "utils/Logger";

export const getAllHistory = createAsyncThunk(
  `${ApiEndpoints.airlines}`,
  async ({ createdAt, page }: { createdAt: Date; page: number }) => {
    const response = await HistoryFilterStorageService.getAllHistory({
      createdAt,
      page,
    });
    Logger.debug("HistoryStorageAction", { response }, "getAllHistory");
    return response;
  },
);
