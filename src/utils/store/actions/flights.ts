import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { FlightsService } from "@services/Apis/flights";
import Logger from "utils/Logger";

export const getArrivedFlights = createAsyncThunk(
  `${ApiEndpoints.arrivedFlights}`,
  async ({ page, belt }: { page: number; belt: string }) => {
    try {
      const response = await FlightsService.getArrivedFlights({
        page,
        belt,
      });
      return response;
    } catch (err) {
      Logger.error("FlightsAction", "getArrivedFlightsACTION", { err });
      throw err;
    }
  },
);

export const getNotArrivedFlights = createAsyncThunk(
  `${ApiEndpoints.notArrivedFlights}`,
  async ({ page, belt }: { page: number; belt: string }) => {
    try {
      const response = await FlightsService.getNotArrivedFlights({
        page,
        belt,
      });
      return response;
    } catch (err) {
      Logger.error("FlightsAction", "getNotArrivedFlightsACTION", { err });
      throw err;
    }
  },
);
