import { combineReducers, configureStore } from "@reduxjs/toolkit";
import airlinesSlice from "./slices/airlines";
import userInfoSlice from "./slices/userInfo";
import historyStorageSlice from "./slices/historyStorage";
import flightsReducer from "./slices/flights";
import lostRequestsReducer from "./slices/lostRequests";
import bagsReducer from "./slices/bags";
import airportsReducer from "./slices/airports";
import storeReducer from "./slices/store";
import flightsBagsSearchReducer from "./slices/search";
import scanBelt from "./slices/scanBelt";
import { persistReducer } from "redux-persist";
// defaults to localStorage
import persistStore from "redux-persist/es/persistStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import userBeltHistoryReducer from "./slices/beltHistory";
import reactotron from "../../../ReactotronConfig";

const persistConfig = {
  key: "root", // Key for the persisted state
  storage: AsyncStorage, // Storage engine (e.g., localStorage, AsyncStorage)
  whitelist: ["belt"], // Array of slice names to persist
  // Optional configurations (blacklist, version, etc.)
};
// ex÷port const rootReducer = combineReducers({ airlines: airlinesSlice})
const persistedReducer = persistReducer(persistConfig, scanBelt);

export const rootReducer = combineReducers({
  airlines: airlinesSlice,
  userInfo: userInfoSlice,
  flights: flightsReducer,
  lostRequests: lostRequestsReducer,
  bags: bagsReducer,
  airports: airportsReducer,
  store: storeReducer,
  flightsBagsSearch: flightsBagsSearchReducer,
  historyStorage: historyStorageSlice,
  belt: persistedReducer,
  userBeltHistory: userBeltHistoryReducer,
});
export const store = configureStore({
  reducer: rootReducer,
  enhancers: (getDefaultEnhancers) =>
    __DEV__ && reactotron.createEnhancer
      ? getDefaultEnhancers().concat(reactotron.createEnhancer())
      : getDefaultEnhancers(),
});

export const persistor = persistStore(store);

//TODO: why?
// export const setupStore = (
//   preloadedState?: PreloadedStateShapeFromReducersMapObject<RootState>,
// ) => {
//   return configureStore({
//     reducer: rootReducer,
//     preloadedState,
//   });
// };

// export type RootState = ReturnType<typeof rootReducer>;
// export type AppStore = ReturnType<typeof setupStore>;
// export type AppDispatch = AppStore["dispatch"];

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
