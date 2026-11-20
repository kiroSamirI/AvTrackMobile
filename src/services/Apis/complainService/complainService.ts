/* eslint-disable camelcase */
import { ComplainType } from "shared/@types/ComplainType";
import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";

export type AddNewComplainParams = {
  email?: string;
  description?: string;
  issue_type_id?: string;
  modelId?: string;
  status?: "open";
};

export class ComplainService {
  public static async getComplainTypes() {
    //issue-types
    try {
      const response = await httpClient.get<{ data: ComplainType[] }>(
        "issue-types",
      );
      return response.data.data.map((complainType) => {
        return {
          label: complainType.name,
          value: complainType.pk,
        };
      });
    } catch (error) {
      Logger.debug("ComplainService", { error });
      throw error;
    }
  }

  public static async addNewComplain(params?: AddNewComplainParams) {
    //issue-create
    try {
      const response = await httpClient.post("issues-create", {
        email: params?.email,
        description: params?.description,
        issue_type_id: params?.issue_type_id,
        status: params?.status,
        model_id: params?.modelId,
      });

      Logger.debug("ComplainService", { data: response.data });
      return response.data;
    } catch (error) {
      Logger.debug("ComplainService", { error });
      throw error;
    }
  }
}
