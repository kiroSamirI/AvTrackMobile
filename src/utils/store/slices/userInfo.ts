import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import { getAllUserInfo } from "../actions/userInfo";
import { User } from "shared/@types/User";

interface userInfoState {
  isLoading: boolean;
  error: unknown | null;
  userInfo: User | null;
}

const initialState: userInfoState = {
  isLoading: false,
  error: null,
  userInfo: null,
};

const userInfoSlice = createSlice({
  name: "userInfo",
  initialState,
  reducers: {
    clearUserInfoInfo: (state) => {
      state.error = initialState.error;
      state.isLoading = initialState.isLoading;
      state.userInfo = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(getAllUserInfo.pending, (state) => {
      state.isLoading = true;
      state.error = null;
      state.userInfo = null;
    });

    builder.addCase(getAllUserInfo.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error;
      state.userInfo = null;
    });

    builder.addCase(
      getAllUserInfo.fulfilled,
      (state, action: PayloadAction<User>) => {
        state.isLoading = false;
        state.error = null;
        state.userInfo = action.payload;
      },
    );
  },
});

export const { clearUserInfoInfo } = userInfoSlice.actions;

export default userInfoSlice.reducer;
