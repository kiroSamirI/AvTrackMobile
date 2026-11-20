import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { getAllAirlines } from "../actions/airlines";

interface airlineState {
  isLoading: boolean;
  error: unknown | null;
  airlines: [];
}

const initialState: airlineState = {
  isLoading: false,
  error: null,
  airlines: [],
};

const airlinesSlice = createSlice({
  name: "custody",
  initialState,
  reducers: {
    clearAirlinesInfo: (state) => {
      state.error = initialState.error;
      state.isLoading = initialState.isLoading;
      state.airlines = initialState.airlines;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getAllAirlines.pending, (state) => {
      state.isLoading = true;
      state.error = null;
      state.airlines = [];
    });

    builder.addCase(getAllAirlines.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error;
      state.airlines = [];
    });

    builder.addCase(
      getAllAirlines.fulfilled,
      (state, action: PayloadAction<[]>) => {
        state.isLoading = false;
        state.error = null;
        state.airlines = action.payload;
      },
    );
  },
});

export const { clearAirlinesInfo } = airlinesSlice.actions;

export default airlinesSlice.reducer;
