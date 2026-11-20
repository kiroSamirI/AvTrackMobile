import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";
import { StoreService } from "@services/Apis/store";
import Logger from "utils/Logger";

export const getStoreBags = createAsyncThunk(
  `${ApiEndpoints.storeBags}`,
  async ({
    storeId,
    page,
    areaId,
    query,
  }: {
    storeId?: string;
    areaId?: string;
    page: number;
    query?: string;
  }) => {
    const response = await StoreService.getStoreBags({
      storeId,
      page,
      areaId,
      query,
    });
    Logger.debug("StoreAction", { getBagsActionResponse: response });

    return response;
  },
);

export const searchStoreBags = createAsyncThunk(
  `${ApiEndpoints.searchStoreBags}`,
  async ({
    storeId,
    page,
    areaId,
    query,
  }: {
    storeId?: string;
    areaId?: string;
    page: number;
    query?: string;
  }) => {
    const response = await StoreService.getStoreBags({
      storeId,
      page,
      areaId,
      query,
    });
    Logger.debug("StoreAction", { getBagsActionResponse: response });

    return response;
  },
);
export const getStoreData = createAsyncThunk(
  `${ApiEndpoints.store}`,
  async ({ storeId }: { storeId: string }) => {
    const response = await StoreService.getStoreData({ storeId });
    Logger.debug("StoreAction", { actionResponse: response });
    return response;
  },
);

export const getStoreSectionData = createAsyncThunk(
  `${ApiEndpoints.storeSectionData}`,
  async ({ sectionId, page }: { sectionId: string; page: number }) => {
    const response = await StoreService.getStoreSectionDetails({
      sectionId,
      page,
    });
    Logger.debug("StoreAction", { actionResponse: response });
    return response;
  },
);
