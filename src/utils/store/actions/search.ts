import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { HistoryFilterStorageService } from "@services/Apis/history";
import { SearchService } from "@services/Apis/search";
import Logger from "utils/Logger";

export const flightsBagsSearch = createAsyncThunk(
  `${ApiEndpoints.flightsBagsSearch}`,
  async ({
    page,
    belt,
    query,
  }: {
    page: number;
    belt: string;
    query: string;
  }) => {
    const response = await SearchService.flightsBagsSearch({
      page,
      belt,
      query,
    });

    return response;
  },
);

export const unloadedFlightsSearch = createAsyncThunk(
  `${ApiEndpoints.searchFlights}`,
  async ({ page, query }: { page: number; query: string }) => {
    const response = await SearchService.unloadedFlightsSearch({
      page,
      query,
    });

    return {
      list: response.data,
      total: response.pagination.total || "0",
    };
  },
);

export const userBeltHistoryAction = createAsyncThunk(
  `${ApiEndpoints.userBeltHistory}`,
  async ({
    page,
    query,
    type,
  }: {
    page: number;
    query: string;
    type: string;
  }) => {
    const response = await HistoryFilterStorageService.getUserBeltHistory({
      page,
      type,
      query,
    });
    Logger.debug("SearchAction", "User belt history fetched", response);
    return response;
  },
);
