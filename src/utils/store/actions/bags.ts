/* eslint-disable camelcase */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { ApiEndpoints } from "@services/Apis";

import { BagsService } from "@services/Apis/Bags";

export const getBagsByStatusORByID = createAsyncThunk(
  `${ApiEndpoints.bags}`,
  async ({
    page,
    lost_request_id,
    bag_tag_no,
    status,
    pk,
  }: {
    page: number;
    lost_request_id?: string;
    bag_tag_no?: string;
    status?: string;
    pk?: string;
  }) => {
    const response = await BagsService.getBagsByStatusORByID({
      page,
      lost_request_id,
      bag_tag_no,
      status,
      pk,
    });
    return {
      list: (response as any)?.data,
      total: (response as any)?.pagination?.total || "0",
    };
  },
);
