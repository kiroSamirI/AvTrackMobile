import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { getAllHistory } from "../actions/historyStorage";
import { Bag, Flight, HistoryStorageData } from "shared/@types/historyStorage";

interface historyStorageState {
  isLoading: boolean;
  error: Error | null | any;
  bags: {
    list: Bag[];
    endReached: boolean;
  };

  flight: {
    list: Flight[];
    endReached: boolean;
  };

  lostRequests: {
    list: [];
    endReached: boolean;
  };
}

const initialState: historyStorageState = {
  isLoading: false,
  error: null,
  bags: {
    endReached: false,
    list: [],
  },
  flight: {
    endReached: false,
    list: [],
  },
  lostRequests: {
    endReached: false,
    list: [],
  },
};

const historyStorageSlice = createSlice({
  name: "historyStorage",
  initialState,
  reducers: {
    clearhistoryStorageInfo: (state) => {
      state.error = initialState.error;
      state.isLoading = initialState.isLoading;
      state.bags.list = [];
      state.flight.list = [];
      state.lostRequests.list = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getAllHistory.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });

    builder.addCase(getAllHistory.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    builder.addCase(
      getAllHistory.fulfilled as any,
      (state, action: PayloadAction<HistoryStorageData>) => {
        state.isLoading = false;
        state.error = null;
        if (action.payload.bags?.length === 0 || action.payload.bags === null) {
          state.bags.endReached = true;
        }
        state.bags.list = [...state.bags.list, ...(action?.payload.bags ?? [])];

        if (
          action.payload.flight?.length === 0 ||
          action.payload.flight === null
        ) {
          state.flight.endReached = true;
        }
        state.flight.list = [
          ...state.flight.list,
          ...(action?.payload.flight ?? []),
        ];

        if (
          action.payload.lostRequests?.length === 0 ||
          action.payload === null
        ) {
          state.lostRequests.endReached = true;
        }
        state.lostRequests.list = [
          ...state.lostRequests.list,
          ...(action?.payload.lostRequests ?? []),
        ];
      },
    );
  },
});

export const { clearhistoryStorageInfo } = historyStorageSlice.actions;

export default historyStorageSlice.reducer;
