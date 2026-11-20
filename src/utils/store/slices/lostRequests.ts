/* eslint-disable camelcase */
import { PayloadAction, createSlice } from "@reduxjs/toolkit";

import { getHistoryLostRequest } from "../actions/lostRequestsHistory";
import { FlightData } from "shared/@types/LostRequest";
import _ from "lodash";

interface LostRequestsState {
  LostRequests: {
    isLoading: boolean;
    error: Error | null | any;
    list: FlightData[];
    endReached: boolean;
  };
}
// [{"bags": [Array], "belt": "", "created_at": "19 June 2024 6:03 PM", "flights_name": "", "pk": "4"}]
const initialState: LostRequestsState = {
  LostRequests: {
    isLoading: false,
    endReached: false,
    error: null,
    list: [],
  },
};

const lostRequests = createSlice({
  name: "lostRequests",
  initialState,
  reducers: {
    clearLostRequestsData: (state) => {
      state.LostRequests = initialState.LostRequests;
    },
  },
  extraReducers: (builder) => {
    // lostRequests cases

    builder.addCase(getHistoryLostRequest.pending, (state) => {
      state.LostRequests.isLoading = true;
      state.LostRequests.error = null;
    });

    builder.addCase(getHistoryLostRequest.rejected, (state, action) => {
      state.LostRequests.isLoading = false;
      state.LostRequests.error = action.payload;
    });

    builder.addCase(
      getHistoryLostRequest.fulfilled as any,
      (state, action: PayloadAction<FlightData[]>) => {
        state.LostRequests.isLoading = false;
        state.LostRequests.error = null;

        if (_.isNull(action.payload) || action.payload?.length === 0) {
          state.LostRequests.endReached = true;
        }

        if (_.isNull(action.payload) && _.isEmpty(state.LostRequests.list)) {
          state.LostRequests.endReached = true;
          state.LostRequests.list = [];
        } else {
          state.LostRequests.list = [
            ...state.LostRequests.list,
            ...(action?.payload ?? []),
          ];
        }
      },
    );
  },
});

export const { clearLostRequestsData } = lostRequests.actions;

export default lostRequests.reducer;
