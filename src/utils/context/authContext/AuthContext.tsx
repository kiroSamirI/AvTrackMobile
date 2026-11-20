import { AnyAction } from "@reduxjs/toolkit";
import AuthService, {
  type LoginResponse,
} from "@services/Apis/AuthService/AuthService";
import React, { createContext } from "react";
import { useDispatch } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { encryptedStorage, storage } from "utils/Storage/Storage";
import { persistor, RootState } from "utils/store";
import { clearScanBeltData } from "utils/store/slices/scanBelt";
import { clearUserInfoInfo } from "utils/store/slices/userInfo";
import Logger from "utils/Logger";
interface SignInData {
  email?: string;
  password?: string;
  uniqueId?: string;
}

interface TAuthContext {
  operations?: {
    signIn: (data: SignInData) => Promise<LoginResponse>;
    signOut: () => void;
  };
  state?: {
    isLoading: boolean;
    isSignout: boolean;
    userToken?: string | null;
  };
}

interface AuthState {
  isLoading: boolean;
  isSignout: boolean;
  userToken?: string | null;
}

interface AuthAction {
  type: "RESTORE_TOKEN" | "SIGN_IN" | "SIGN_OUT";
  token?: string;
}

export const AuthContext = createContext<TAuthContext>({});

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = React.useReducer(
    (
      prevState: AuthState,
      action: AuthAction,
    ): AuthState => {
      switch (action.type) {
        case "RESTORE_TOKEN":
          return {
            ...prevState,
            userToken: action.token,
            isLoading: false,
          };
        case "SIGN_IN":
          return {
            ...prevState,
            isSignout: false,
            userToken: action.token,
          };
        case "SIGN_OUT":
          return {
            ...prevState,
            isLoading: false,
            isSignout: true,
            userToken: null,
          };
        default:
          return prevState;
      }
    },
    {
      isLoading: true,
      isSignout: false,
      userToken: null,
    },
  );
  const reduxDispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  React.useEffect(() => {
    // Fetch the token from storage then navigate to our appropriate place
    const bootstrapAsync = async () => {
      let userToken;

      try {
        userToken = encryptedStorage.getString("token");
      } catch (e) {
        // Restoring token failed
        Logger.debug("authContext", "## Restoring token failed ##");
      }

      // After restoring token, we may need to validate it in production apps

      // This will switch to the App screen or Auth screen and this loading
      // screen will be unmounted and thrown away.
      dispatch({ type: "RESTORE_TOKEN", token: userToken });
    };

    bootstrapAsync();
  }, []);

  const authContext = React.useMemo(
    () => ({
      signIn: async (data: SignInData) => {
        // In a production app, we need to send some data (usually username, password) to server and get a token
        // We will also need to handle errors if sign in failed
        // After getting token, we need to persist the token using `SecureStore`
        // In the example, we'll use a dummy token

        try {
          const result = await AuthService.login({
            password: data.password,
            email: data.email,
            // eslint-disable-next-line camelcase
            unique_id: data.uniqueId,
          });

          dispatch({ type: "SIGN_IN", token: result.token });
          return result;
        } catch (error) {
          Logger.debug("authContext", "## Error happened while logging in", error);
          throw error;
        }
      },
      signOut: async () => {
        await persistor.flush();
        await persistor.purge();

        reduxDispatch(clearUserInfoInfo());
        storage.set("scanSkipped", false);
        reduxDispatch(clearScanBeltData());
        encryptedStorage.clearAll();

        dispatch({ type: "SIGN_OUT" });
      },
    }),
    [],
  );

  AuthProvider.prototype.operations = authContext;

  const getAuthValue = () => {
    return { operations: authContext, state };
  };

  return (
    <AuthContext.Provider value={getAuthValue()}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
