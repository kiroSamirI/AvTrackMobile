import "react-native-gesture-handler";
import React from "react";
import { StatusBar, useColorScheme, LogBox } from "react-native";
import SplashScreen from "react-native-splash-screen";
/**
 * ? Local Imports
 */
import { isAndroid } from "@freakycoder/react-native-helpers";
import Navigation from "./src/navigation";

import { store } from "./src/utils/store";
import { Provider } from "react-redux";
import Logger from "utils/Logger";
import Config from "react-native-config";
import "utils/date"; // Africa/Cairo default timezone

LogBox.ignoreAllLogs();

const App = () => {
  const scheme = useColorScheme();
  // const isDarkMode = scheme === "dark";

  Logger.info("App", "App started", {
    scheme,
    isAndroid,
    isDarkMode: scheme === "dark",
    env: Config.APP_ENV,
  });

  React.useEffect(() => {
    StatusBar.setBarStyle("light-content");
    if (isAndroid) {
      StatusBar.setBackgroundColor("rgba(0,0,0,0)");
      StatusBar.setTranslucent(true);
    }

    setTimeout(() => {
      SplashScreen.hide();
    }, 750);
  }, [scheme]);

  return (
    <Provider store={store}>
      <Navigation />
    </Provider>
  );
};

export default App;
