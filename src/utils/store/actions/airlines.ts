import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { AirlinesService } from "@services/Apis/airlines";

export const getAllAirlines = createAsyncThunk(
  `${ApiEndpoints.airlines}`,
  async () => {
    const response = await AirlinesService.getAllAirlines({
      page: undefined as any,
    });
    return response;
  },
);
