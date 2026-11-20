import Reactotron from "reactotron-react-native";
import { reactotronRedux } from "reactotron-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";

declare global {
  interface Console {
    tron: typeof Reactotron;
  }
}

const reactotron = Reactotron.setAsyncStorageHandler!(AsyncStorage)
  .configure({ name: "AvTrack" })
  .useReactNative({
    asyncStorage: { ignore: ["persist:root"] },
    networking: { ignoreUrls: /symbolicate/ },
    errors: { veto: () => false },
  })
  .use(reactotronRedux())
  .connect();

if (__DEV__) {
  reactotron.clear();
  console.tron = reactotron;
}

export default reactotron;
