import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { Bag, Flight } from "shared/@types/Flight";
import { userBeltHistoryAction } from "../actions/search";
import { LostRequestsApiResponse } from "shared/@types/LostRequest";
import Logger from "utils/Logger";

interface SearchState {
  result: {
    isLoading: boolean;
    error: Error | null | any;
    list: (LostRequestsApiResponse | Flight | Bag)[];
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
};

const userBeltHistory = createSlice({
  name: "userBeltHistory",
  initialState,
  reducers: {
    clearBeltUserHistory: (state) => {
      state.result = initialState.result;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(userBeltHistoryAction.pending, (state) => {
      state.result.isLoading = true;
      state.result.error = null;
    });

    builder.addCase(userBeltHistoryAction.rejected, (state, action) => {
      state.result.isLoading = false;
      state.result.error = action.error;
    });

    builder.addCase(
      userBeltHistoryAction.fulfilled,
      (
        state,
        action: PayloadAction<{
          lostRequests: LostRequestsApiResponse[];
          flights: Flight[];
          bags: Bag[];
        }>,
      ) => {
        Logger.debug("BeltHistorySlice", "Belt history fulfilled", state, action?.payload);
        state.result.isLoading = false;
        state.result.error = null;

        const lostRequests = action.payload?.lostRequests || [];
        const flights = action.payload?.flights || [];
        const bags = action.payload?.bags || [];

        if (
          lostRequests.length === 0 &&
          flights.length === 0 &&
          bags.length === 0
        ) {
          state.result.endReached = true;
        }

        state.result.list = [
          ...state.result.list,
          ...flights,
          ...bags,
          ...lostRequests,
        ];
      },
    );
  },
});

export const { clearBeltUserHistory } = userBeltHistory.actions;

export default userBeltHistory.reducer;
