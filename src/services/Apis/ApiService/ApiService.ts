import axios, { AxiosError } from "axios";
import Config from "react-native-config";
import AuthService from "../AuthService/AuthService";
import Toast from "react-native-toast-message";
import AuthProvider from "utils/context/authContext/AuthContext";
import { store } from "utils/store";
import { clearScanBeltData } from "utils/store/slices/scanBelt";
import { storage } from "utils/Storage/Storage";
import { localStrings } from "shared/localization";
import Logger from "utils/Logger";

export const httpClient = axios.create({
  baseURL: Config.REACT_APP_API_URL,
  timeout: 20000,
});

Logger.debug("ApiService", { Config });

const requestInterceptor = async (config: any) => {
  const { token } = AuthService;

  const newConfig = config;
  if (config.headers["Content-Type"] !== "multipart/form-data") {
    newConfig.headers["Content-Type"] = "application/json";
  }
  // inject the token inside the request
  if (token) {
    newConfig.headers.Authorization = `Bearer ${token}`;
  }

  if (config.url?.includes("refresh-token")) {
    newConfig.headers.Authorization = `Bearer ${AuthService.rToken}`;
  }

  Logger.debug("ApiService", { newConfig });
  newConfig.headers["Accept-Language"] = localStrings.getLanguage();
  return newConfig;
};

// const retryRequest = (originalRequest: AxiosRequestConfig) => {
//   return new Promise((resolve, reject) => {
//     if (originalRequest?.headers) {
//       originalRequest.headers.Authorization = `Bearer ${AuthService.token}`;
//     }

//     try {
//       const newResponse = axios(originalRequest);

//       resolve(newResponse);
//     } catch (e) {
//       reject(e);
//     }
//   });
// };

const errorInterceptor = async (err: AxiosError) => {
  Logger.error("ApiService", { errorInterceptor: JSON.stringify(err) });
  if (err.response?.status === 401 && AuthService.isLoggedIn()) {
    //handle refresh token
    // AuthService.refreshToken();
    // retryRequest(err.config);
    Logger.error("ApiService", "Auth error - signing out", err);

    Toast.show({
      autoHide: true,
      type: "info",
      text1: "session expired",
      text2: "please login again",
      visibilityTime: 2000,
    });

    AuthProvider.prototype.operations.signOut();
    store.dispatch(clearScanBeltData());
    storage.clearAll();
  } else if (err.response?.status) {
    return Promise.reject(err?.response);
  }

  return Promise.reject(err);
};

httpClient.interceptors.request.use(requestInterceptor);
httpClient.interceptors.response.use((res) => res.data, errorInterceptor);
