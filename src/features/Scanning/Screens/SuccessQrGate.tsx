//import liraries
import fonts from "@fonts";
import { useNavigation, useRoute } from "@react-navigation/native";

import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import { SCREENS } from "@shared-constants";
import _ from "lodash";
import LottieView from "lottie-react-native";
import { SuccessQrGateScreenRouteProp } from "navigation";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import Toast from "react-native-toast-message";
import { useSelector } from "react-redux";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { storage } from "utils/Storage/Storage";
import { RootState } from "utils/store";
const successState = (props: { title?: string; description?: string }) => (
  <>
    <LottieView
      source={require("../../../assets/lottie/success-lottie.json")}
      autoPlay
      loop
      progress={1}
      cacheComposition={false}
      style={styles.lottie}
    />
    <TextWrapper
      fontFamily={fonts.poppins.bold}
      h1
      style={styles.text}
      color={"#FFFFFF"}
    >
      {props?.title ? props?.title : localStrings.QRVerified}
    </TextWrapper>
    <TextWrapper
      fontFamily={fonts.poppins.regular}
      h4
      style={styles.text}
      color={"#FFFFFF"}
    >
      {props?.description ? props?.description : localStrings.qrDesc}
    </TextWrapper>
  </>
);
const errorState = () => (
  <>
    <LottieView
      source={require("../../../assets/lottie/error.json")}
      autoPlay
      loop
      progress={1}
      cacheComposition={false}
      style={styles.lottie}
    />
    <TextWrapper
      fontFamily={fonts.poppins.bold}
      h1
      style={styles.text}
      color={"#FFFFFF"}
    >
      {localStrings.somethingWentWrong}
    </TextWrapper>
  </>
);
// create a component
const SuccessQrGate = () => {
  const route = useRoute<SuccessQrGateScreenRouteProp>();
  const { params } = route;
  const navigate = useNavigation<any>();
  const type = route?.params?.type;
  const sectionStoreParams = route?.params?.sectionStoreParams;
  const {
    userInfo: { userInfo },
    belt: {
      belt: { userBelt },
    },
  } = useSelector((state: RootState) => state);
  const isStorage: boolean =
    !!userInfo?.role?.find((r) => r.name.toLowerCase() === "store") || false;
  const isBelt: boolean =
    !!userInfo?.role?.find((r) => r.name.toLowerCase() === "belt") || false;
  const isDriver: boolean =
    !!userInfo?.role?.find((r) => r.name.toLowerCase() === "driver") || false;

  useEffect(() => {
    setTimeout(() => {
      const _params = params;

      if (_params?.type === "scanBelt" || _params?.type === "scanCar") {
        if (_params?.success && !_.isEmpty(userBelt)) {
          if (
            _params?.type === "scanCar" &&
            isDriver &&
            ["car", "vehicle"].includes(userBelt.type?.toLowerCase() ?? "")
          ) {
            navigate.reset({
              index: 0,
              routes: [{ name: SCREENS.DRIVERHOME as never }],
            });
            storage.set("scanSkipped", false);
            return;
          }

          if (userBelt.type?.toLowerCase() === "store" && isStorage) {
            navigate.reset({
              index: 0,
              routes: [{ name: SCREENS.STORAGEHOME as never }],
            });
            storage.set("scanSkipped", false);
            return;
          }

          if (userBelt.type?.toLowerCase() === "makeup_belt" && isBelt) {
            navigate.reset({
              index: 0,
              routes: [{ name: SCREENS.BELTHOME as never }],
            });
            storage.set("scanSkipped", false);
            return;
          }
          Toast.show({
            type: "error",
            text1: localStrings.toastErrorDesc,
            text1Style: {
              flexWrap: "wrap",
            },
          });

          navigate.pop();
        } else {
          // Toast

          Toast.show({
            type: "error",
            text1: localStrings.somethingWentWrong,
            text1Style: {
              flexWrap: "wrap",
            },
            visibilityTime: 2000,
          });

          navigate.pop();
        }
      } else if (_params?.type === "assignBags") {
        if (_params.success) {
          navigate.replace(SCREENS.FLIGHTDETAILS, {
            flightPk: _params?.flightPK,
          });
        } else {
          navigate.pop();
        }
      } else {
        if (_params?.success && type === "addBagToSectionStore") {
          navigate.replace(SCREENS.SECTIONDETAILS, {
            sectionId: sectionStoreParams.sectionID,
            sectionName: sectionStoreParams.sectionName,
            status: sectionStoreParams.status,
          });
        } else if (_params?.success) {
          navigate.replace("LostRequestDetails", {
            lostRequestNumber: _params?.lostRequestNumber,
          });
        } else if (type === "scanBelt") {
          navigate.replace("RushHome", { belt: _params?.belt });
        } else {
          navigate.pop();
        }
      }
    }, 1000);
  }, [userBelt]);
  return (
    <Screen withGradient={true}>
      {params?.success ? successState(params) : errorState()}
    </Screen>
  );
};

// define your styles
const styles = StyleSheet.create({
  text: {
    paddingLeft: 10,
    alignSelf: "center",
    textAlign: "center",
  },
  lottie: {
    width: 300,
    height: 300,
    alignSelf: "center",
    marginBottom: -100,
  },
});

//make this component available to the app
export default SuccessQrGate;
