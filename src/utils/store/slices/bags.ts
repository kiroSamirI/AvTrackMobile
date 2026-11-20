/* eslint-disable camelcase */
import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { FlightData } from "shared/@types/LostRequest";
import { getBagsByStatusORByID } from "../actions/bags";

interface BagsState {
  Bags: {
    isLoading: boolean;
    error: Error | null | any;
    list: FlightData[];
    total: string | null;
    endReached: boolean;
  };
}
// [{"bags": [Array], "belt": "", "created_at": "19 June 2024 6:03 PM", "flights_name": "", "pk": "4"}]
const initialState: BagsState = {
  Bags: {
    isLoading: false,
    endReached: false,
    error: null,
    total: null,
    list: [],
  },
};

const Bags = createSlice({
  name: "bags",
  initialState,
  reducers: {
    clearBagsData: (state) => {
      state.Bags = { ...initialState.Bags };
    },
  },
  extraReducers: (builder) => {
    // Bags cases

    builder.addCase(getBagsByStatusORByID.pending, (state) => {
      state.Bags.isLoading = true;
      state.Bags.error = null;
    });

    builder.addCase(getBagsByStatusORByID.rejected, (state, action) => {
      state.Bags.isLoading = false;
      state.Bags.error = action.payload;
    });

    builder.addCase(
      getBagsByStatusORByID.fulfilled,
      (state, action: PayloadAction<{ list: FlightData[]; total: string }>) => {
        state.Bags.isLoading = false;
        state.Bags.error = null;
        state.Bags.total = action.payload?.total;
        if (action.payload?.list === null) {
          state.Bags.endReached = true;
        }
        state.Bags.list = [
          ...state.Bags.list,
          ...(action?.payload?.list || []),
        ];
      },
    );
  },
});

export const { clearBagsData } = Bags.actions;

export default Bags.reducer;
