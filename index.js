/**
 * @format
 */

import "./ReactotronConfig";
import { AppRegistry, LogBox } from "react-native";
import App from "./src/screens/Splash/splash";
import { name as appName } from "./app.json";
import { persistor, store } from "./src/utils/store";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

const Root = () => {
  LogBox.ignoreLogs(['Warning: ...']);
  return (
      <Provider store={store}>
        <PersistGate persistor={persistor} loading={null}>
         <App />
        </PersistGate>
      </Provider>
  );
};

AppRegistry.registerComponent(appName, () => Root);
