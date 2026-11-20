import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { AirportsService } from "@services/Apis/Airports";
import Logger from "utils/Logger";

export const getAllAirports = createAsyncThunk(
  `${ApiEndpoints.airlines}`,
  async (params: { query: string; page: number }) => {
    try {
      const response = await AirportsService.getAllAirports(params);
      return response;
    } catch (err) {
      Logger.error("AirportsAction", "getAllAirportsACTION", { err });
      throw err;
    }
  },
);
