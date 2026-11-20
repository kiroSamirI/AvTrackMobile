import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { LostRequestService } from "@services/Apis/lostRequests";

export const getHistoryLostRequest = createAsyncThunk(
  `${ApiEndpoints.lostRequestsHistory}`,
  async ({ page, query }: { page?: number; query?: string }) => {
    const response = await LostRequestService.getHistory({ page, query });
    return response?.data;
  },
);
