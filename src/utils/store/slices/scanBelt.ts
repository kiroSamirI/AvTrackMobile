import {
  PayloadAction,
  SerializedError,
  createSlice,
} from "@reduxjs/toolkit";
import { getscanBelt } from "../actions/scanBelt";
import { Belt } from "shared/@types/Belt";
import Logger from "utils/Logger";

interface BeltsState {
  belt: {
    isLoading: boolean;
    error: Error | SerializedError | null;
    userBelt: Belt | null;
  };
}

const initialState: BeltsState = {
  belt: {
    isLoading: false,
    error: null,
    userBelt: {},
  },
};

const scanBelt = createSlice({
  name: "scanBelt",
  initialState,
  reducers: {
    clearScanBeltData: (state) => {
      state.belt = initialState.belt;
    },
    setUserBelt: (state, action) => {
      state.belt.userBelt = action.payload;
    },
    setUserBeltError: (state, action) => {
      state.belt.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    // arrived flights cases

    builder.addCase(getscanBelt.pending, (state) => {
      state.belt.isLoading = true;
      state.belt.error = null;
    });

    builder.addCase(getscanBelt.rejected, (state, action) => {
      Logger.debug("ScanBeltSlice", "Redux - error -state", { action });
      state.belt.isLoading = false;
      state.belt.error = action.error;
      state.belt.userBelt = null;
    });

    builder.addCase(
      getscanBelt.fulfilled as any,
      (state, action: PayloadAction<Belt>) => {
        state.belt.isLoading = false;
        state.belt.error = null;
        state.belt.userBelt = action.payload;
      },
    );
  },
});

export const { clearScanBeltData, setUserBelt, setUserBeltError } =
  scanBelt.actions;

export default scanBelt.reducer;
