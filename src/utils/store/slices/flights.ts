import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { getArrivedFlights, getNotArrivedFlights } from "../actions/flights";
import { Flight } from "shared/@types/Flight";
import _ from "lodash";

interface FlightsState {
  arrivedFlights: {
    isLoading: boolean;
    error: Error | null | any;
    list: Flight[];
    total: string;
    endReached: boolean;
  };
  arrivedTotalCount: number | undefined;
  notArrivedFlights: {
    isLoading: boolean;
    error: Error | null | any;
    list: Flight[];
    total: string;
    endReached: boolean;
  };
  notArrivedTotalCount: number | undefined;
}

const initialState: FlightsState = {
  arrivedFlights: {
    isLoading: false,
    endReached: false,
    error: null,
    total: "0",
    list: [],
  },
  arrivedTotalCount: 0,
  notArrivedTotalCount: 0,
  notArrivedFlights: {
    isLoading: false,
    endReached: false,
    error: null,
    total: "0",
    list: [],
  },
};

const flights = createSlice({
  name: "flights",
  initialState,
  reducers: {
    clearArrivedFlightsData: (state) => {
      state.arrivedFlights = initialState.arrivedFlights;
    },
    clearNotArrivedFlightsData: (state) => {
      state.notArrivedFlights = initialState.notArrivedFlights;
    },
  },
  extraReducers: (builder) => {
    // arrived flights cases

    builder.addCase(getArrivedFlights.pending, (state) => {
      state.arrivedFlights.isLoading = true;
      state.arrivedFlights.error = null;
    });

    builder.addCase(getArrivedFlights.rejected, (state, action) => {
      state.arrivedFlights.isLoading = false;
      state.arrivedFlights.error =
        action.payload || action.error.message || "An unknown error occurred";
    });

    builder.addCase(
      getArrivedFlights.fulfilled,
      (
        state,
        action: PayloadAction<{
          data: Flight[];
          pagination: {
            total: number;
            arrived_count?: number;
            not_arrived_count?: number;
          };
        }>,
      ) => {
        state.arrivedFlights.isLoading = false;
        state.arrivedFlights.error = null;
        state.arrivedTotalCount = action.payload.pagination?.arrived_count;
        state.notArrivedTotalCount =
          action.payload.pagination?.not_arrived_count;

        if (_.isNull(action.payload) || action.payload?.data?.length === 0) {
          state.arrivedFlights.endReached = true;
        } else if (
          _.isNull(action.payload.data) &&
          _.isEmpty(state.arrivedFlights.list)
        ) {
          state.arrivedFlights.endReached = true;
          state.arrivedFlights.list = [];
        } else {
          state.arrivedFlights.list = [
            ...state.arrivedFlights.list,
            ...action.payload.data,
          ];
        }
      },
    );

    // not arrived flights cases
    builder.addCase(getNotArrivedFlights.pending, (state) => {
      state.notArrivedFlights.isLoading = true;
      state.notArrivedFlights.error = null;
    });

    builder.addCase(getNotArrivedFlights.rejected, (state, action) => {
      state.notArrivedFlights.isLoading = false;
      state.notArrivedFlights.error =
        action.payload || action.error.message || "An unknown error occurred";
      state.notArrivedFlights.list = [];
    });

    builder.addCase(
      getNotArrivedFlights.fulfilled,
      (
        state,
        action: PayloadAction<{
          data: Flight[];
          pagination: {
            total: number;
            arrived_count?: number;
            not_arrived_count?: number;
          };
        }>,
      ) => {
        state.notArrivedFlights.isLoading = false;
        state.notArrivedFlights.error = null;
        state.notArrivedTotalCount =
          action.payload.pagination?.not_arrived_count;
        state.arrivedTotalCount = action.payload.pagination?.arrived_count;

        if (
          _.isNull(action.payload.data) ||
          action.payload?.data?.length === 0
        ) {
          state.notArrivedFlights.endReached = true;
        }
        if (
          _.isNull(action.payload.data) &&
          _.isEmpty(state.notArrivedFlights.list)
        ) {
          state.notArrivedFlights.endReached = true;
          state.notArrivedFlights.list = [];
        } else {
          state.notArrivedFlights.list = [
            ...state.notArrivedFlights.list,
            ...action.payload.data,
          ];
        }
      },
    );
  },
});

export const { clearNotArrivedFlightsData, clearArrivedFlightsData } =
  flights.actions;

export default flights.reducer;
