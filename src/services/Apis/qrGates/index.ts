import { httpClient } from "../ApiService/ApiService";
import Logger from "utils/Logger";
export interface QrBody {
  qrValue: string;
}

interface QrFor {
  pk: string;
  name: string;
  type: string;
  url: string;
  status: boolean;
  created_at: string;
}

interface Data {
  pk: string;
  type: string;
  qr_code: string;
  qr_for: QrFor;
}

interface ApiResponse {
  data: Data;
}

//TODO:  add type of response in shared/types
class GetQRService {
  public static async getQR(QrBody: QrBody): Promise<ApiResponse> {
    try {
      Logger.debug("QrGatesService", '&&', QrBody)
      const response = await httpClient.post("get-qr", {
        code: Number(QrBody.qrValue),
      });
      Logger.info("QrGatesService", { response: response.data });
      return response.data;
    } catch (err) {
      Logger.error("QrGatesService", "getQR", { err });
      throw (err as any)?.data;
    }
  }
}

export { GetQRService };
