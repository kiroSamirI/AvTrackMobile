import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { Flight } from "shared/@types/Flight";
import { BagResult, FlightsBagsSearch } from "shared/@types/FlightsBagsSearch";
import { flightsBagsSearch, unloadedFlightsSearch } from "../actions/search";
import Logger from "utils/Logger";

interface SearchState {
  result: {
    isLoading: boolean;
    error: Error | null | any;
    list: (BagResult | Flight)[];
    endReached: boolean;
  };
  unloadedFlights: {
    isLoading: boolean;
    error: Error | null | any;
    list: (BagResult | Flight)[];
    endReached: boolean;
  };
}

const initialState: SearchState = {
  result: {
    isLoading: false,
    endReached: false,
    error: null,
    list: [],
  },
  unloadedFlights: {
    isLoading: false,
    endReached: false,
    error: null,
    list: [],
  },
};

const search = createSlice({
  name: "search",
  initialState,
  reducers: {
    clearSearchResultData: (state) => {
      state.result = initialState.result;
    },
    clearUnloadedFlightsSearchResultData: (state) => {
      state.unloadedFlights = initialState.unloadedFlights;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(flightsBagsSearch.pending, (state) => {
      state.result.isLoading = true;
      state.result.error = null;
    });

    builder.addCase(flightsBagsSearch.rejected, (state, action) => {
      state.result.isLoading = false;
      state.result.error = action.payload;
    });

    builder.addCase(
      flightsBagsSearch.fulfilled,
      (state, action: PayloadAction<FlightsBagsSearch>) => {
        state.result.isLoading = false;
        state.result.error = null;
        Logger.debug("SearchSlice", {
          bagsLength: action.payload.bags.length,
          flightsLength: action.payload.flight.length,
        });
        if (
          action.payload.bags.length === 0 &&
          action.payload.flight.length === 0
        ) {
          state.result.endReached = true;
        }
        state.result.list = [
          ...state.result.list,
          ...action.payload.bags,
          ...action.payload.flight,
        ];
      },
    );

    builder.addCase(unloadedFlightsSearch.pending, (state) => {
      state.unloadedFlights.isLoading = true;
      state.unloadedFlights.error = null;
      // state.unloadedFlights.list = [];
    });

    builder.addCase(unloadedFlightsSearch.rejected, (state, action) => {
      state.unloadedFlights.isLoading = false;
      state.unloadedFlights.error = action.payload;
      // state.unloadedFlights.list = [];
    });

    builder.addCase(
      unloadedFlightsSearch.fulfilled,
      (
        state,
        action: PayloadAction<{ list: Flight[]; total: string | number }>,
      ) => {
        state.unloadedFlights.isLoading = false;
        state.unloadedFlights.error = null;
        // state.unloadedFlights.total = action.payload?.total;
        if (action.payload?.list === null) {
          state.unloadedFlights.endReached = true;
        }
        state.unloadedFlights.list = [
          ...state.unloadedFlights.list,
          ...(action?.payload?.list || []),
        ];
      },
    );
  },
});

export const { clearSearchResultData, clearUnloadedFlightsSearchResultData } =
  search.actions;

export default search.reducer;
