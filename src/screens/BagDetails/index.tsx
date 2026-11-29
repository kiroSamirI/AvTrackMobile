//import liraries
import fonts from "@fonts";
import {
  StackActions,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import { BagsService } from "@services/Apis/Bags";
import Button from "@shared-components/Button";
import Report from "@shared-components/Report/Report";
import StateModal from "@shared-components/StateModal/StateModal";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import Timeline from "@shared-components/Timeline";
import { lotties } from "@theme/themes";
import { imageUrlToDataUri } from "@utils";
import { AxiosError } from "axios";
import _ from "lodash";
import LottieView from "lottie-react-native";
import { BagDetailsScreenRouteProp } from "navigation";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Image, Platform, StyleSheet, View } from "react-native";
import Share from "react-native-share";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { TouchableOpacity } from "react-native-gesture-handler";
// import { Image } from "react-native-svg";
import { useDispatch } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { BagHistory } from "shared/@types/Flight";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { getBagsByStatusORByID } from "utils/store/actions/bags";
import FormInput from "@shared-components/FormInput";
import { useForm, useWatch } from "react-hook-form";
import Logger from "utils/Logger";
import { formatApiDate, formatApiDateOnly, formatApiTimeOnly } from "utils/date";
import {
  BluetoothDeviceInfo,
  listBondedPrinters,
  printUnloadedBagLabel,
  requestBluetoothPermissions,
} from "@services/BluetoothPrinter";
import Toast from "react-native-toast-message";

//TO_DO: need refresh here after submit a status

function convertDateFormat(dateString: string) {
  const match = dateString.match(/(\d+) (\w+) (\d+) (\d+:\d+) (AM|PM)/);
  if (!match) {
    return null;
  }

  const [, day, month, year, time, period] = match;
  const months: { [key: string]: string } = {
    January: "01",
    February: "02",
    March: "03",
    April: "04",
    May: "05",
    June: "06",
    July: "07",
    August: "08",
    September: "09",
    October: "10",
    November: "11",
    December: "12",
  };

  return `${time} ${period}, ${day}/${months[month]}/${year}`;
}

const mapTransactionTimeLine = (
  timelineData: BagHistory[],
): { time: string; status: string }[] => {
  Logger.debug("BagDetails", "timelineData", timelineData);
  return (
    timelineData?.map((item: BagHistory) => ({
      time: item?.created_at,
      status: item?.new_status || "",
    })) || []
  );
};

const LabelAndValue = ({
  label,
  value,
}: {
  label?: string;
  value: string;
  status?: "Delivered";
}) => (
  <View style={styles.LabelAndValue}>
    <TextWrapper style={styles.label}>{label}</TextWrapper>
    <TextWrapper>{value}</TextWrapper>
  </View>
);

const BagDetails = () => {
  const navigate = useNavigation();
  const route = useRoute<BagDetailsScreenRouteProp>();
  const { params } = route;
  const [warnning, setWarning] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState<boolean>(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const withDeliverBtn = params?.submitBtnStatus === "DELIVERED";
  const withRushBtn = params?.submitBtnStatus === "RUSH";
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const { control, getValues, trigger } = useForm<{
    organization: string;
    passengerName: string;
  }>();
  const [organization, passengerName] = useWatch({
    control,
    name: ["organization", "passengerName"],
  });
  const isDeliverFormIncomplete =
    !organization?.trim() || !passengerName?.trim();
  const onSetBagStatusHandler = useCallback(async () => {
    return await BagsService.bagsUpdateStatus({
      bagId: params?.bag?.pk,
      status: params?.submitBtnStatus,
      organization: getValues("organization"),
      passengerName: getValues("passengerName"),
    });
  }, []);

  const getBagDetails = useCallback(async (bagId?: string) => {
    return await BagsService.getBagDetails({
      bagId: bagId,
    });
  }, []);

  const {
    lazyApiCall: getBagDetailsLazy,
    state: { data: bagDetails, isLoading: bagLoading },
  } = useApiState({
    apiCall: getBagDetails,
    isLazy: true,
  });

  const fetchBag = useCallback(
    () =>
      dispatch(
        getBagsByStatusORByID({
          page: 1,
          bag_tag_no: params?.bag?.bag_tag_no,
          pk: params?.bag?.pk,
        }),
      ),
    [dispatch],
  );
  Logger.debug("BagDetails", "BagDetails rendered", bagDetails);

  useEffect(() => {
    // fetchBag();

    if (params?.bag?.pk) {
      getBagDetailsLazy(params?.bag?.pk);
    }
  }, [params?.bag?.pk]);

  const {
    lazyApiCall: _onSetBagStatusHandler,
    state: { data, isLoading, error },
    resetApiCallState,
  } = useApiState({
    apiCall: onSetBagStatusHandler,
    isLazy: true,
  });

  const onConfirmDeliver = useCallback(async () => {
    if (!withRushBtn) {
      const isValid = await trigger(["organization", "passengerName"]);
      if (!isValid) return;
    }
    _onSetBagStatusHandler();
    setWarning(false);
  }, [withRushBtn, trigger, _onSetBagStatusHandler]);

  const shareImageFallback = async () => {
    if (!bagDetails?.bag_tag_url) {
      Alert.alert("Error", "could not print the qrcode");
      return;
    }

    const imageDataUri = await imageUrlToDataUri(bagDetails.bag_tag_url);
    await Share.open({
      title: "Share bag tag image",
      url: imageDataUri,
      type: "image/png",
      filename: `bag-${bagDetails.bag_tag_no || "tag"}`,
    });
  };

  const printLabelToDevice = async (deviceAddress?: string) => {
    const unloaded = bagDetails?.unloaded_data;
    const flight = bagDetails?.flight;
    const device = await printUnloadedBagLabel(
      {
        bagTagNo: bagDetails?.bag_tag_no,
        passengerName: unloaded?.passenger_name,
        passengerPhone: unloaded?.passenger_phone,
        passengerEmail: unloaded?.passenger_email,
        airportRepName: unloaded?.airpoter_name,
        airportRepPhone: unloaded?.airpoter_phone,
        itemCount: unloaded?.item_count,
        itemDescription: unloaded?.item_description,
        flightNumber: flight?.flight_number,
        airport: flight?.airport,
        airportIata: flight?.airport_iata_code,
        airlineName: flight?.airline_name,
        qrPayload: bagDetails?.bag_tag_no,
      },
      deviceAddress,
    );

    Toast.show({
      type: "success",
      text1: "Printed",
      text2: `Sent to ${device.name || "XP-428B"}`,
      visibilityTime: 2500,
    });
  };

  const pickPrinterAndPrint = async (devices: BluetoothDeviceInfo[]) => {
    Alert.alert(
      "Select printer",
      "Choose XP-428B (or another paired printer)",
      [
        ...devices.map((device) => ({
          text: `${device.name || "Printer"} (${device.address})`,
          onPress: () => {
            printLabelToDevice(device.address).catch((error) => {
              Logger.debug("BagDetails", "Bluetooth print failed", error);
              Alert.alert(
                "Print failed",
                error instanceof Error ? error.message : "could not print",
              );
            });
          },
        })),
        {
          text: "Share image instead",
          onPress: () => {
            shareImageFallback().catch(() => {
              Alert.alert("Error", "could not print the qrcode");
            });
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
    );
  };

  const createPDF = async () => {
    try {
      const granted = await requestBluetoothPermissions();
      if (!granted) {
        Alert.alert(
          "Permission required",
          "Bluetooth permission is required to print to XP-428B.",
        );
        return;
      }

      const devices = await listBondedPrinters();
      const preferredXp = devices.find((device) =>
        /xp-?428|xprinter|428b/i.test(device.name || ""),
      );

      if (preferredXp) {
        await printLabelToDevice(preferredXp.address);
        return;
      }

      if (devices.length === 1) {
        await printLabelToDevice(devices[0].address);
        return;
      }

      if (devices.length > 1) {
        await pickPrinterAndPrint(devices);
        return;
      }

      Alert.alert(
        "XP-428B not found",
        "No paired Bluetooth printer found.\n\n1) Use a physical Android device (not emulator)\n2) Pair XP-428B in Android Settings → Bluetooth\n3) Open this bag again and tap Print\n\nSharing an image over Bluetooth will not print TSPL on XP-428B.",
        [
          {
            text: "Share image",
            onPress: () => {
              shareImageFallback().catch(() => {
                Alert.alert("Error", "could not print the qrcode");
              });
            },
          },
          { text: "OK", style: "cancel" },
        ],
      );
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "User did not share"
      ) {
        return;
      }
      Logger.debug(
        "BagDetails",
        "could not print the qrcode",
        error instanceof Error ? error.message : error,
      );
      Alert.alert(
        "Print failed",
        error instanceof Error ? error.message : "could not print the qrcode",
        [
          {
            text: "Share image",
            onPress: () => {
              shareImageFallback().catch(() => {
                Alert.alert("Error", "could not print the qrcode");
              });
            },
          },
          { text: "OK", style: "cancel" },
        ],
      );
    }
  };

  const getISDeliveredDisable = () => {
    return bagDetails?.bag_history?.some(
    (obj: any) => obj?.stage === "Delivered" || obj?.stage === "Livré",
    );
  };
  const getISRushedDisable = () => {
    return bagDetails?.bag_history?.some(
    (obj: any) => obj?.stage === "Rush" || obj?.stage === "Se précipiter",
    );
  };
  useEffect(() => {
    if (data) {
      setTimeout(() => {
        getBagDetailsLazy(params?.bag?.pk);
      }, 2000);
      setIsDisabled(true);
    }
  }, [data, error]);

  const getErrorProps = ():
    | Error
    | (Partial<AxiosError> & {
        title?: string;
        subTitle?: string;
        primaryButtonProps?: { title: string; onPress: () => void };
        secondaryButtonProps?: { title: string; onPress: () => void };
        error?: Error | AxiosError | null;
      }) => {
    return {
      title: localStrings.error,
      subTitle: localStrings.internetConnectionErrorMessage,
      primaryButtonProps: {
        onPress: () => {
          resetApiCallState();
        },
        title: localStrings.errorPrimaryButton!,
      },
      error: error,
      message: error?.message || localStrings.anUnexpectedError,
    };
  };

  return (
    <Screen
      title={`Bag#${params?.bag?.bag_tag_no}`}
      backButtonTitle={localStrings.back}
      titleProps={{
        fontFamily: fonts.poppins.semiBold,
        bottom: 8,
        marginLeft: -60,
      }}
      withBack={true}
      whiteBackground={true}
      onBack={() => {
        navigate.goBack();
      }}
      headerRightSideComponent={
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => {
              setReportModalVisible(true);
            }}
          >
            <TextWrapper fontFamily={fonts.poppins.semiBold} color="#E60000">
              {localStrings.reportButtonTitle}
            </TextWrapper>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Home"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={() => {
              // Each role's home is the root of the stack (see useRedirection).
              navigate.dispatch(StackActions.popToTop());
            }}
          >
            <Icon type={IconType.Feather} name="home" size={22} color="#002788" />
          </TouchableOpacity>
        </View>
      }
    >
      {bagLoading ? (
        <View style={styles.loadingContainer}>
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.loadingAnimation}
            autoPlay={true}
            progress={1}
          />
        </View>
      ) : (
        <>
          <View style={styles.cardContainer}>
            {LabelAndValue({
              label: localStrings.flightnumber,
              value: bagDetails?.flight?.flight_number || "",
            })}
            {LabelAndValue({
              label: localStrings.airline,
              value: bagDetails?.flight?.airline_name || "",
            })}
            {LabelAndValue({
              label: localStrings.arrivalTime,
              value: formatApiTimeOnly(bagDetails?.flight?.flight_time),
            })}
            {LabelAndValue({
              label: localStrings.flightDate,
              value: formatApiDateOnly(bagDetails?.flight?.flight_time),
            })}
            {LabelAndValue({
              label: localStrings.makeupbelt,
              value: bagDetails?.flight?.makeup_belt || "",
            })}
            {LabelAndValue({
              label: localStrings.claimBelt,
              value: bagDetails?.flight?.makeup_belt || "",
            })}
            {!_.isEmpty(bagDetails?.bag_history?.[0]?.created_at) &&
              LabelAndValue({
                label: localStrings.firstScan,
                value: formatApiDate(bagDetails?.bag_history?.[0]?.created_at),
              })}
            {!_.isEmpty(
              bagDetails?.bag_history?.[bagDetails?.bag_history?.length - 1]
                ?.created_at,
            ) &&
              LabelAndValue({
                label: localStrings.lastScan,
                value: formatApiDate(
                  bagDetails?.bag_history?.[bagDetails?.bag_history?.length - 1]
                    ?.created_at,
                ),
              })}
            {/* {bagDetails?.status === "IN_STORE" &&
              LabelAndValue({ label: "Location", value: bagDetails?.status })} */}
          </View>
          {bagDetails?.bag_tag_url && (
            <View style={styles.qrSection}>
              <Image
                // source={{ uri: bagDetails.bag_tag_url }}
                source={{ uri: bagDetails?.bag_tag_url }}
                resizeMode="cover"
                style={styles.qrImage}
              />

              <Button
                onPress={() => {
                  createPDF();
                }}
              >
                <Icon
                  type={IconType.FontAwesome5}
                  name="print"
                  color={"white"}
                />
                <TextWrapper
                  text="Print"
                  fontFamily={fonts.poppins.semiBold}
                  color="white"
                  style={styles.printButtonText}
                />
              </Button>
            </View>
          )}
          {!_.isEmpty(bagDetails?.bag_history) && (
            <TextWrapper color="#7D7D7D" style={styles?.transactionStyle}>
              {localStrings.transactionHistory}
            </TextWrapper>
          )}
          <Timeline
            timelineData={mapTransactionTimeLine(bagDetails?.bag_history) || []}
          />
          <StateModal
            header={
              withRushBtn
                ? localStrings.headerStateModalRush
                : localStrings.headerStateModal
            }
            isLoading={isLoading}
            onSuccess={async () => {
              resetApiCallState();
              await getBagDetailsLazy(params?.bag?.pk);
            }}
            ExtraChild={<TextWrapper>alooo</TextWrapper>}
            // withTimeOut={false}
            // afterSuccess={fetchBag}
            data={data}
            error={getErrorProps()}
            warn={
              warnning
                ? {
                    primaryButtonProps: {
                      onPress: () => {
                        setWarning(false);
                      },
                      title: "No",
                    },
                    secondaryButtonProps: {
                      onPress: onConfirmDeliver,
                      disabled: !withRushBtn && isDeliverFormIncomplete,
                      title:
                        (withRushBtn
                          ? localStrings.btnTitleRush
                          : localStrings.btnTitleDelivered) || "",
                    },
                  }
                : null
            }
          >
            {!withRushBtn ? (
              <>
                <FormInput
                  containerStyle={styles.inputsContainer}
                  control={control}
                  name={"organization"}
                  placeholder={localStrings.organization}
                  returnKeyType="next"
                  keyboardType="default"
                  autoCapitalize="words"
                  styleInput={styles.bilingualInput}
                  rules={{
                    required: {
                      value: true,
                      message: localStrings.empty ?? "",
                    },
                  }}
                />
                <FormInput
                  containerStyle={styles.inputsContainer}
                  control={control}
                  name={"passengerName"}
                  placeholder={localStrings.passengerName?.placeholder}
                  returnKeyType="next"
                  keyboardType="default"
                  autoCapitalize="words"
                  styleInput={styles.bilingualInput}
                  rules={{
                    required: {
                      value: true,
                      message: localStrings.empty ?? "",
                    },
                  }}
                />
              </>
            ) : null}
          </StateModal>

          {withDeliverBtn ? (
            <Button
              disabled={isDisabled || getISDeliveredDisable()}
              style={[
                styles.button,
                isDisabled || getISDeliveredDisable()
                  ? styles.deliveredButtonDisabled
                  : styles.deliveredButtonEnabled,
              ]}
              textColor="white"
              onPress={() => {
                setWarning(true);
              }}
            >
              <TextWrapper color="white">
                {" "}
                {localStrings.deliveredbtn}
              </TextWrapper>
            </Button>
          ) : (
            <></>
          )}

          {withRushBtn ? (
            <Button
              disabled={getISRushedDisable()}
              customStyle={[
                styles.button,
                isDisabled || getISRushedDisable()
                  ? styles.rushButtonDisabled
                  : styles.rushButtonEnabled,
              ]}
              textColor="white"
              onPress={() => {
                setWarning(true);
              }}
            >
              <TextWrapper
                color={isDisabled || getISRushedDisable() ? "grey" : "#002788"}
                fontFamily={fonts.poppins.semiBold}
              >
                {localStrings.makeAsARush}
              </TextWrapper>
            </Button>
          ) : (
            <></>
          )}
        </>
      )}
      <Report
        reportedItem={`Bag ${params?.bag?.pk}`}
        isVisible={reportModalVisible}
        onClose={() => {
          setReportModalVisible(false);
        }}
        modelId={params.bag.pk}
      />
    </Screen>
  );
};

// define your styles
const styles = StyleSheet.create({
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: responsiveStyles.scaleSize(16),
  },
  cardContainer: {
    borderRadius: responsiveStyles.scaleSize(7),
    marginHorizontal: responsiveStyles.scaleSize(12),
    marginVertical: responsiveStyles.scaleSize(12),
    padding: responsiveStyles.scaleSize(14),
    backgroundColor: "#F9F9F9",
  },
  LabelAndValue: {
    justifyContent: "space-between",
    flexDirection: "row",
    marginBottom: responsiveStyles.scaleSize(5),
    alignItems: "center",
  },
  label: {
    color: "#7D7D7D",
  },
  button: {
    width: "90%",
    backgroundColor: "#002788",
    borderRadius: responsiveStyles.scaleSize(5),
    justifyContent: "center",
    marginTop: responsiveStyles.scaleSize(7),
    bottom: "5%",
    alignSelf: "center",
  },
  transactionStyle: {
    marginTop: 5,
    marginHorizontal: responsiveStyles.scaleSize(16),
  },
  inputsContainer: {
    flexDirection: "row",
    marginVertical: 10,
    paddingHorizontal: 10,
  },
  bilingualInput: {
    fontFamily: Platform.OS === "android" ? "sans-serif" : undefined,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 150,
  },
  loadingAnimation: {
    width: 70,
    height: 70,
  },
  qrSection: {
    flexDirection: "column",
    marginBottom: 10,
    alignItems: "center",
  },
  qrImage: {
    width: 170,
    height: 170,
    marginBottom: 10,
  },
  printButtonText: {
    margin: 5,
  },
  deliveredButtonEnabled: {
    backgroundColor: "#002788",
  },
  deliveredButtonDisabled: {
    backgroundColor: "grey",
  },
  rushButtonEnabled: {
    backgroundColor: "white",
    borderColor: "#002788",
    borderWidth: 1,
  },
  rushButtonDisabled: {
    backgroundColor: "lightGrey",
    borderColor: "grey",
    borderWidth: 1,
  },
});

//make this component available to the app
export default BagDetails;
