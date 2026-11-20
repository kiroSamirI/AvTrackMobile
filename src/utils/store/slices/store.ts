import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import _ from "lodash";
import { StoreBags } from "shared/@types/StoreBags";
import {
  getStoreBags,
  getStoreData,
  getStoreSectionData,
  searchStoreBags,
} from "../actions/store";
import { Store, StoreDetails } from "shared/@types/Store";
import Logger from "utils/Logger";

function filterDuplicates(list: any[]) {
  const seenPks = new Set();
  const filteredList = list.filter((item: any) => {
    if (seenPks.has(item.pk)) {
      return false;
    } else {
      seenPks.add(item.pk);
      return true;
    }
  });

  return filteredList;
}

interface StoreState {
  storeBags: {
    isLoading: boolean;
    error: Error | null | any;
    list: StoreBags[];
    storeBagsCount: number;
    endReached: boolean;
  };
  store: {
    isLoading: boolean;
    error: Error | null | any;
    data: Store | null;
    storeCapacity: number;
    endReached: boolean;
  };
  storeSectionDetails: {
    isLoading: boolean;
    error: Error | null | any;
    list: StoreDetails[];
    endReached: boolean;
  };
  storageSearch: {
    isLoading: boolean;
    error: Error | null | any;
    list: StoreBags[];
    endReached: boolean;
  };
}

const initialState: StoreState = {
  storeBags: {
    isLoading: false,
    endReached: false,
    error: null,
    list: [],
    storeBagsCount: 0,
  },
  store: {
    isLoading: false,
    endReached: false,
    error: null,
    data: null,
    storeCapacity: 0,
  },
  storeSectionDetails: {
    isLoading: false,
    endReached: false,
    error: null,
    list: [],
  },
  storageSearch: {
    isLoading: false,
    endReached: false,
    error: null,
    list: [],
  },
};

const flights = createSlice({
  name: "store",
  initialState,
  reducers: {
    clearStoreBagsData: (state) => {
      state.storeBags = {
        ...initialState.storeBags,
        storeBagsCount: state.storeBags.storeBagsCount,
      };
    },
    clearStoreSectionsData: (state) => {
      state.store = initialState.store;
    },
    clearStoreSectionDetailsData: (state) => {
      state.storeSectionDetails = initialState.storeSectionDetails;
    },
    clearStoreBagSearchData: (state) => {
      state.storageSearch = initialState.storageSearch;
    },
  },
  extraReducers: (builder) => {
    // getStoreBags cases

    builder.addCase(getStoreBags.pending, (state) => {
      state.storeBags.isLoading = true;
      state.storeBags.error = null;
    });

    builder.addCase(getStoreBags.rejected, (state, action) => {
      state.storeBags.isLoading = false;
      state.storeBags.error = action.payload;
    });

    builder.addCase(
      getStoreBags.fulfilled,
      (state, action: PayloadAction<StoreBags[]>) => {
        Logger.debug("StoreSlice", "PayloadAction<StoreBags[]>", { action });
        state.storeBags.isLoading = false;
        state.storeBags.error = null;

        if (_.isNull(action.payload) || action.payload.length === 0) {
          state.storeBags.endReached = true;
        }
        state.storeBags.list = filterDuplicates([
          ...state.storeBags.list,
          ...(action.payload ?? []),
        ]);
      },
    );

    // searchStoreBags cases

    builder.addCase(searchStoreBags.pending, (state) => {
      state.storageSearch.isLoading = true;
      state.storageSearch.error = null;
    });

    builder.addCase(searchStoreBags.rejected, (state, action) => {
      state.storageSearch.isLoading = false;
      state.storageSearch.error = action.payload;
    });

    builder.addCase(
      searchStoreBags.fulfilled,
      (state, action: PayloadAction<StoreBags[]>) => {
        Logger.debug("StoreSlice", "Search - PayloadAction<StoreBags[]>", { action });
        state.storageSearch.isLoading = false;
        state.storageSearch.error = null;

        if (_.isNull(action.payload) || action.payload.length === 0) {
          state.storageSearch.endReached = true;
        }
        state.storageSearch.list = [
          ...state.storageSearch.list,
          ...(action.payload ?? []),
        ];
      },
    );

    // getStoreData cases
    builder.addCase(getStoreData.pending, (state) => {
      state.store.isLoading = true;
      state.store.error = null;
      state.store.data = null;
    });

    builder.addCase(getStoreData.rejected, (state, action) => {
      state.store.isLoading = false;
      state.store.error = action.payload;
    });

    builder.addCase(
      getStoreData.fulfilled,
      (state, action: PayloadAction<Store>) => {
        Logger.debug("StoreSlice", { action });
        state.store.isLoading = false;
        state.store.error = null;
        state.store.data = action.payload;
        state.storeBags.storeBagsCount = action.payload.bags_count;
        state.store.storeCapacity = action.payload.capacity;
      },
    );

    // getStoreSectionDetailsData cases
    builder.addCase(getStoreSectionData.pending, (state) => {
      state.storeSectionDetails.isLoading = true;
      state.storeSectionDetails.error = null;
    });

    builder.addCase(getStoreSectionData.rejected, (state, action) => {
      state.storeSectionDetails.isLoading = false;
      state.storeSectionDetails.error = action.payload;
    });

    builder.addCase(
      getStoreSectionData.fulfilled,
      (state, action: PayloadAction<StoreDetails[]>) => {
        Logger.debug("StoreSlice", { action });
        state.storeSectionDetails.isLoading = false;
        state.storeSectionDetails.error = null;

        if (_.isNull(action.payload) || action.payload?.length === 0) {
          state.storeSectionDetails.endReached = true;
        }
        if (
          _.isNull(action.payload) &&
          _.isEmpty(state.storeSectionDetails.list)
        ) {
          state.storeSectionDetails.endReached = true;
          state.storeSectionDetails.list = [];
        } else {
          state.storeSectionDetails.list = [
            ...state.storeSectionDetails.list,
            ...action.payload,
          ];
        }
      },
    );
  },
});

export const {
  clearStoreBagsData,
  clearStoreSectionsData,
  clearStoreBagSearchData,
} = flights.actions;

export default flights.reducer;
