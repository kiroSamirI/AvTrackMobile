import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { getAllAirports } from "../actions/airports";
import _ from "lodash";
import Logger from "utils/Logger";

interface Airportstate {
  isLoading: boolean;
  error: unknown | null;
  airports: [];
  total: string;
  endReached: boolean;
}

const initialState: Airportstate = {
  isLoading: false,
  error: null,
  endReached: false,
  total: "0",
  airports: [],
};

const airportsSlice = createSlice({
  name: "airports",
  initialState,
  reducers: {
    clearAirportsInfo: (state) => {
      state.error = initialState.error;
      state.isLoading = initialState.isLoading;
      state.airports = initialState.airports;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getAllAirports.pending, (state) => {
      state.isLoading = true;
      state.error = null;
      state.airports = [];
    });

    builder.addCase(getAllAirports.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error;
      state.airports = [];
    });

    builder.addCase(
      getAllAirports.fulfilled as any,
      (
        state,
        action: PayloadAction<{
          data: [];
          pagination: { total: number };
        }>,
      ) => {
        Logger.debug("AirportsSlice", "fullfiled", { action });
        state.isLoading = false;
        state.error = null;

        if (_.isNull(action.payload) || action.payload?.data?.length === 0) {
          state.endReached = true;
        } else if (_.isNull(action.payload.data) && _.isEmpty(state.airports)) {
          state.endReached = true;
          state.airports = [];
        } else {
          state.airports = [...state.airports, ...(action.payload?.data ?? [])];
        }
      },
    );
  },
});

export const { clearAirportsInfo } = airportsSlice.actions;

export default airportsSlice.reducer;
