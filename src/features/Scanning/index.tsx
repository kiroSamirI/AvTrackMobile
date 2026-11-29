/* eslint-disable camelcase */
//import liraries
import fonts from "@fonts";
import { useNavigation, useRoute } from "@react-navigation/native";

import TextWrapper from "@shared-components/TextWrapper/TextWrapper";

import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import ManualInputs from "./ManualInputs";
import IconButton from "@screens/IconButton";
import Screen from "shared/screen/Screen";
import { images } from "@theme/themes";
import Button from "@shared-components/Button";
import StateModal from "@shared-components/StateModal/StateModal";
import Toast, { BaseToast, ErrorToast } from "react-native-toast-message";
import { ThunkDispatch } from "redux-thunk";
import { RootState } from "utils/store";
import { AnyAction } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";
import { clearLostRequestsData } from "utils/store/slices/lostRequests";
import {
  ScanningScreenRouteProp,
  SuccessQrGateScreenNavigationProp,
} from "navigation";
import { SCREENS } from "@shared-constants";
import { storage } from "utils/Storage/Storage";
import { KeyboardAvoidingScrollView } from "react-native-keyboard-avoiding-scroll-view";
import { clearScanBeltData } from "utils/store/slices/scanBelt";
import { useAuth } from "shared/Hooks/useAuth";
import { LostRequestService } from "@services/Apis/lostRequests";
import { localStrings } from "shared/localization";
import { clearUserInfoInfo } from "utils/store/slices/userInfo";
import useScanner from "shared/Hooks/useScanner";
import Logger from "utils/Logger";

const Scanning = () => {
  const navigate = useNavigation<SuccessQrGateScreenNavigationProp | any>();
  const route = useRoute<ScanningScreenRouteProp>();
  const type = route.params?.type;
  const lostRequestNumberParam = route.params?.lostRequestNumber;
  const sectionStoreParams = route.params?.sectionInfo;
  const auth = useAuth();
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const [activeTab, setActiveTab] = useState("scanQr");
  const [success, setSuccess] = useState(false);
  const [isAnyActionTaken, setIsAnyActionTaken] = useState(false);
  const [scannedData, setScannedData] = React.useState("");
  Logger.debug("Scanning", { type });
  useEffect(() => {
    () => {
      dispatch(clearLostRequestsData());

      setActiveTab("scanQr");
      if (route?.params.withBack === false) {
        dispatch(clearUserInfoInfo());
      }
    };
  }, []);

  const [warnning, setWarning] = useState(false);
  const showToast = (success: boolean, message?: string) => {
    if (success) {
      setSuccess(true);
      setIsAnyActionTaken(true);
      Toast.show({
        text1Style: { fontFamily: fonts.poppins.black },
        type: "success",
        text1: message ?? localStrings.successToastDescription,
        visibilityTime: 2000,
      });
    } else {
      setIsAnyActionTaken(true);
      Toast.show({
        type: "error",
        text1Style: { fontFamily: fonts.poppins.black },
        text1: message ?? localStrings.somethingWentWrong,
        visibilityTime: 2000,
      });
    }
  };

  // const result = UseHoneyWellScan(
  //   activeTab,
  //   type,
  //   showToast,
  //   lostRequestNumberParam,
  //   sectionStoreParams,
  //   {
  //     flight_id: route?.params?.pk,
  //     user_id: route?.params?.user_id,
  //     flight_date: route?.params?.flight_date,
  //     status: route?.params?.status,
  //     beltName: route.params.beltName,
  //   },
  // );
  const result = useScanner(
    activeTab,
    type,
    showToast,
    lostRequestNumberParam,
    sectionStoreParams,
    {
      flight_id: route?.params?.pk,
      user_id: route?.params?.user_id,
      flight_date: route?.params?.flight_date,
      status: route?.params?.status,
      beltName: route.params.beltName,
      isMisrouted: route?.params?.isMisrouted,
      airportId: route?.params?.airportId,
      airlineId: route?.params?.airlineId,
      originalAirline: route?.params?.originalAirline,
      originalFlight: route?.params?.originalFlight,
      passengerName: route?.params?.passengerName,
      organization: route?.params?.organization,
    },
  );

  const handleTabPress = (tabName: string) => {
    setActiveTab(tabName);
  };

  const renderButton = (tabName: string, label: string) => {
    const isActive = activeTab === tabName;
    return (
      <>
        <TouchableOpacity
          onPress={() => handleTabPress(tabName)}
          style={styles.activeButton}
        >
          {isActive ? (
            <LinearGradient
              colors={["rgba(160, 160, 160, 0.55)", "#3D3D3D"]}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 1, y: 1 }}
              locations={[0.0543, 0.9199]}
              style={styles.activeGradient}
            >
              <TextWrapper color="#FFFFFF" style={styles.text}>
                {label}
              </TextWrapper>
            </LinearGradient>
          ) : (
            <TextWrapper color={"#8A8A8A"} style={styles.text}>
              {label}
            </TextWrapper>
          )}
        </TouchableOpacity>
      </>
    );
  };

  const renderContent = () => {
    let content;
    if (activeTab === "scanQr") {
      content = (
        <>
          {type === "BAGS" ||
          type === "LOSTBAGS" ||
          type === "assignBags" ||
          type === "unloaded" ||
          type === "deliverStore" ||
          type === "reStore" ? (
            <View style={styles.scannerBackground}>
              <Image source={images.Scanner} resizeMode="contain" />
            </View>
          ) : (
            <View style={{}}>
              <IconButton name={"barCode"} width={300} height={260} />
            </View>
          )}
          <TextWrapper
            color="#A4A2A2"
            style={[styles.scanDescription, { marginTop: type === "LOSTBAGS" ? 10 : 20 }]}
            text={
              type === "unloaded" ||
              type === "deliverStore" ||
              type === "reStore"
                ? localStrings.barcodeDescription
                : localStrings.qrDescription
            }
          />
        </>
      );
    } else if (activeTab === "enterManually") {
      content = (
        <KeyboardAvoidingScrollView
          keyboardShouldPersistTaps={"handled"}
          contentContainerStyle={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ManualInputs
            type={type}
            setSuccess={setSuccess}
            sectionStoreParams={sectionStoreParams}
            showToast={showToast}
            lostRequestNumber={
              result?.lostRequestNumber || route.params?.lostRequestNumber || ""
            }
            params={route?.params}
          />
        </KeyboardAvoidingScrollView>
      );
    }

    return (
      <View style={styles.contentWrapper}>
        {content}
      </View>
    );
  };

  const onDeleteLostRequest = () => {
    LostRequestService.deleteLostRequest(lostRequestNumberParam ?? "")
      .then((result) => {
        return result;
      })
      .catch((e) => {
        Logger.debug("Scanning", "onDeleteLostRequest", e);
      });
  };

  const renderFinishButton = () => {
    return (
      <View style={styles.finishButtonRow}>
        <Button
          labelStyle={{ width: "100%" }}
          customStyle={styles.finishButton}
          onPress={() => {
            if (success) {
              navigate.replace("SuccessQrGate", {
                success: true,
                type,
                flightPK: route?.params?.pk,
                title: localStrings.succesQrGateDesc,
                description: " ",
                sectionStoreParams,
                lostRequestNumber:
                  result?.lostRequestNumber || route.params?.lostRequestNumber,
              });
            } else if (success === false && type === "scanQr") {
              navigate.replace("SuccessQrGate", {
                success: success,
                title: localStrings.somethingWentWrong,
                description: " ",
                lostRequestNumber:
                  result?.lostRequestNumber || route.params?.lostRequestNumber,
              });
            } else if (
              success === false &&
              (type === "BAGS" ||
                type === "LOSTBAGS" ||
                type === "addBagToSectionStore" ||
                type === "assignBags")
            ) {
              setWarning(true);
            } else {
              navigate.replace("SuccessQrGate", {
                success: success,
                title: localStrings.somethingWentWrong,
                description: " ",
                lostRequestNumber:
                  result?.lostRequestNumber || route.params?.lostRequestNumber,
              });
            }
          }}
        >
          <TextWrapper
            style={styles.finishButtonText}
            color="#FFFFFF"
          >
            {localStrings.finishbtn}
          </TextWrapper>
        </Button>
      </View>
    );
  };
  const SkipButton = () => (
    <TouchableOpacity
      onPress={() => {
        dispatch(clearScanBeltData());
        storage.set("scanSkipped", true);
        navigate.reset({
          index: 0,
          routes: [{ name: SCREENS.RUSHHOME as never }],
        });
      }}
      style={styles.skipButton}
    >
      <TextWrapper color="white" fontFamily={fonts.poppins.semiBold}>
        {localStrings.skip}
      </TextWrapper>
    </TouchableOpacity>
  );
  const toastConfig = {
    success: (props: any) => (
      <BaseToast
        {...props}
        text1NumberOfLines={2}
        text2NumberOfLines={2}
        style={styles.toastBorder}
      />
    ),
    error: (props: any) => (
      <ErrorToast {...props} text1NumberOfLines={2} text2NumberOfLines={2} />
    ),
  };
  const logoutButton = () => (
    <TouchableOpacity
      onPress={async () => {
        dispatch(clearScanBeltData());
        storage.set("scanSkipped", false);
        dispatch(clearUserInfoInfo());
        dispatch(clearScanBeltData());
        await auth.operations?.signOut();
        navigate.reset({
          index: 0,
          routes: [{ name: SCREENS.LOGIN as never }],
        });
      }}
    >
      <TextWrapper color="white" fontFamily={fonts.poppins.semiBold}>
        {localStrings.logout}
      </TextWrapper>
    </TouchableOpacity>
  );

  return (
    <Screen
      withGradient={true}
      whiteBackground={false}
      title={""}
      titleProps={{ style: { flex: 1, textAlign: "center" } }}
      withBack={route?.params?.withBack ?? true}
      headerLeftSideComponent={
        type === "scanBelt" || type === "scanCar" ? logoutButton() : <></>
      }
      headerRightSideComponent={
        type === "scanBelt" ? (
          <SkipButton />
        ) : type === "deliverStore" ? (
          <TouchableOpacity
            onPress={() => navigate.goBack()}
            style={styles.skipButton}
          >
            <TextWrapper color="white" fontFamily={fonts.poppins.semiBold}>
              {localStrings.anotherPassenger}
            </TextWrapper>
          </TouchableOpacity>
        ) : (
          <></>
        )
      }
      onBack={() => {
        if (!warnning) {
          setWarning(true);
        } else {
          navigate.pop();
        }
      }}
    >
      <Toast config={toastConfig} />
      <TextWrapper color="#FFFFFF" style={styles.text}>
        {type === "scanBelt" || type === "scanCar"
          ? route?.params?.title
          : (type === "addBagToSectionStore" ||
              type === "LOSTBAGS" ||
              type === "reStore") &&
            route?.params?.title
          ? `${localStrings.scanbarcode} — ${route.params.title}`
          : localStrings.scanbarcode}
      </TextWrapper>
      <View style={styles.mainContent}>
        {renderContent()}
      </View>
      <View style={styles.buttonContainer}>
        {renderButton(
          "scanQr",
          type === "unloaded" ||
          type === "deliverStore" ||
          type === "reStore"
            ? localStrings.scanbarcode || ""
            : localStrings.scanqr || "",
        )}
        {renderButton("enterManually", localStrings.enterManually || "")}
      </View>

      {type === "BAGS" ||
      type === "LOSTBAGS" ||
      type === "addBagToSectionStore" ||
      type === "assignBags" ? (
        renderFinishButton()
      ) : (
        <></>
      )}

      <StateModal
        header={
          success === false && type !== "scanQr"
            ? localStrings.modalexistdescription
            : localStrings.modalexistdescriptionwithoutFinish
        }
        warn={
          warnning
            ? {
                primaryButtonProps: {
                  onPress: () => {
                    setWarning(false);
                  },
                  title: localStrings.continueScan || "",
                },
                secondaryButtonProps: {
                  onPress: () => {
                    if (success === false && type === "LOSTBAGS") {
                      onDeleteLostRequest();
                    }
                    setWarning(true);
                    navigate.pop();
                  },
                  title:
                    success === false && type !== "scanQr"
                      ? localStrings.yesexist || ""
                      : localStrings.yesWithoutFinish || "",
                },
              }
            : undefined
        }
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    flexDirection: "row",
    borderRadius: 20,
    marginHorizontal: "2%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#282828",
  },
  activeButton: {
    borderRadius: 20,
    flex: 1,
    alignItems: "center",
    margin: 5,
  },
  activeGradient: {
    borderRadius: 20,
    paddingVertical: 10,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    color: fonts.poppins.semiBold,
    fontSize: 16,
    textAlign: "center",
    margin: 17,
  },
  finishButton: {
    textAlign: "center",
    alignContent: "center",
    flex: 1,
    backgroundColor: "transparent",
  },
  scannerBackground: {
    backgroundColor: "#282828",
  },
  scanDescription: {
    alignContent: "center",
    textAlign: "center",
    marginHorizontal: 18,
  },
  contentWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  finishButtonRow: {
    flexDirection: "row",
    marginTop: "1%",
    marginBottom: "5%",
  },
  finishButtonText: {
    textAlign: "center",
    alignContent: "center",
  },
  skipButton: {
    marginLeft: -20,
  },
  toastBorder: {
    borderColor: "#D8D8D8",
  },
  mainContent: {
    alignItems: "center",
    justifyContent: "space-between",
    flex: 7,
  },
});

export default Scanning;
