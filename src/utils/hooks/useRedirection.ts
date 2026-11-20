import { useNavigation } from "@react-navigation/native";
import { SCREENS } from "@shared-constants";
import _ from "lodash";
import Toast from "react-native-toast-message";
import { useSelector } from "react-redux";
import { localStrings } from "shared/localization";
import { storage } from "utils/Storage/Storage";
import { RootState } from "utils/store";

const useRedirection = () => {
  const navigation = useNavigation();
  const { userBelt } = useSelector((state: RootState) => state.belt.belt);
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const redirect = ({
    isBelt,
    isStore,
    isLoggedIn,
    isDriver,
    isUnloaded,
    isLeftBehind,
  }: {
    isStore: boolean;
    isBelt: boolean;
    isUnloaded: boolean;
    isLeftBehind: boolean;
    isDriver: boolean;
    isLoggedIn: boolean;
  }) => {
    const scanSkipped = storage.getBoolean("scanSkipped");
    if (isLoggedIn) {
      if (isDriver) {
        const hasScannedCar =
          !_.isEmpty(userBelt) &&
          ["car", "vehicle"].includes(
            userBelt.type?.toLowerCase() ?? "",
          );
        if (hasScannedCar) {
          navigation.reset({
            index: 0,
            routes: [{ name: SCREENS.DRIVERHOME as never }],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [
              {
                name: SCREENS.SCANNING as never,
                params: {
                  type: "scanCar",
                  withBack: false,
                  title: `${localStrings.scanQrCode} ${localStrings.forCar}`,
                },
              },
            ],
          });
        }
        return;
      }
      if (
        userInfo &&
        (scanSkipped ||
          (!_.isUndefined(isBelt) &&
            !isBelt &&
            !_.isUndefined(isStore) &&
            !isStore)) &&
        !_.isUndefined(isUnloaded) &&
        !isUnloaded &&
        !_.isUndefined(isLeftBehind) &&
        !isLeftBehind
      ) {
        // if skipped redirect to the rush flow
        navigation.reset({
          index: 0,
          routes: [{ name: SCREENS.RUSHHOME as never }],
        });
      } else if (
        (scanSkipped || isUnloaded || isLeftBehind) &&
        !_.isUndefined(isBelt) &&
        !isBelt &&
        !_.isUndefined(isStore) &&
        !isStore
      ) {
        // if the scanned thing is unloaded or left behind then go to the unloaded and left behind flow
        navigation.reset({
          index: 0,
          routes: [
            {
              name: SCREENS.UNLOADEDRXANDLEFTBEHINDHOME as never,
              params: {
                type: isUnloaded ? "unloaded" : "leftBehind",
              },
            },
          ],
        });
      } else if (!_.isEmpty(userBelt)) {
        if (userBelt.type?.toLowerCase() === "store" && isStore) {
          // if the scanned thing has type store then go to the store flow
          navigation.reset({
            index: 0,
            routes: [{ name: SCREENS.STORAGEHOME as never }],
          });
        } else if (userBelt.type?.toLowerCase() === "makeup_belt" && isBelt) {
          // if the scanned thing has type belt then go to the belt flow
          navigation.reset({
            index: 0,
            routes: [{ name: SCREENS.BELTHOME as never }],
          });
        } else {
          // otherwise show informative message to contact the support team
          Toast.show({
            type: "error",
            visibilityTime: 2000,

            text1: localStrings.toastErrorDesc,
          });
          navigation.goBack();
        }
      }
    }
  };
  return { redirect };
};

export { useRedirection };
