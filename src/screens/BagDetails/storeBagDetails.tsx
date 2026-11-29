//import liraries
import fonts from "@fonts";
import { useNavigation, useRoute } from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import { BagsService } from "@services/Apis/Bags";
import Button from "@shared-components/Button";
import Report from "@shared-components/Report/Report";
import StateModal from "@shared-components/StateModal/StateModal";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import Timeline from "@shared-components/Timeline";
import { lotties } from "@theme/themes";
import { AxiosError } from "axios";
import _ from "lodash";
import LottieView from "lottie-react-native";
import { StoreBagDetailsScreenRouteProp } from "navigation";
import React, { useCallback, useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { TouchableOpacity } from "react-native-gesture-handler";
import { useDispatch } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { BagHistory } from "shared/@types/Flight";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { getBagsByStatusORByID } from "utils/store/actions/bags";
import { useForm, useWatch } from "react-hook-form";
import FormInput from "@shared-components/FormInput";
import { formatApiDate, formatApiDateOnly, formatApiTimeOnly } from "utils/date";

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
  return (
    timelineData?.map((item: BagHistory) => ({
      time: item?.created_at || "",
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

const StoreBagDetails = () => {
  const navigate = useNavigation();
  const route = useRoute<StoreBagDetailsScreenRouteProp>();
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

  // const {
  //   Bags: { list: bag, isLoading: bagLoading, error: bagError },
  // } = useSelector((state: RootState) => state.bags);

  const getBagDetails = useCallback(async () => {
    return await BagsService.getStoreBagDetails({
      bagId: params?.storeBagId,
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

  useEffect(() => {
    params?.storeBagId && fetchBag();
    params?.storeBagId && getBagDetailsLazy();
  }, [params?.storeBagId]);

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

  const getISDeliveredDisable = () => {
    return bagDetails?.bag?.bag_history?.some(
      (obj: any) => obj?.stage === "Delivered",
    );
  };
  const getISRushedDisable = () => {
    return bagDetails?.bag?.bag_history?.some((obj: any) => obj?.stage === "Rush");
  };

  useEffect(() => {
    if (data) {
      setTimeout(() => {
        getBagDetailsLazy();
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
      message: error?.message || "An unexpected error occurred.",
    };
  };
  return (
    <Screen
      title={`Bag#${bagDetails?.bag?.bag_tag_no}`}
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
        <TouchableOpacity
          onPress={() => {
            setReportModalVisible(true);
          }}
        >
          <TextWrapper fontFamily={fonts.poppins.semiBold} color="#E60000">
            {localStrings.reportButtonTitle}
          </TextWrapper>
        </TouchableOpacity>
      }
    >
      {bagLoading ? (
        <View
          style={styles.inlineStyle1}
        >
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.inlineStyle2}
            autoPlay={true}
            progress={1}
          />
        </View>
      ) : (
        <>
          <View style={styles.cardContainer}>
            {LabelAndValue({
              label: localStrings.flightnumber,
              value: bagDetails?.bag?.flight?.flight_number || "",
            })}
            {LabelAndValue({
              label: localStrings.airline,
              value: bagDetails?.bag?.flight?.airline_name || "",
            })}
            {LabelAndValue({
              label: localStrings.arrivalTime,
              value: formatApiTimeOnly(bagDetails?.bag?.flight?.flight_time),
            })}
            {LabelAndValue({
              label: localStrings.flightDate,
              value: formatApiDateOnly(bagDetails?.bag?.flight?.flight_time),
            })}
            {LabelAndValue({
              label: localStrings.makeupbelt,
              value: bagDetails?.bag?.flight?.makeup_belt || "",
            })}
            {LabelAndValue({
              label: localStrings.claimBelt,
              value: bagDetails?.bag?.flight?.makeup_belt || "",
            })}
            {!_.isEmpty(bagDetails?.bag?.bag_history?.[0]?.created_at) &&
              LabelAndValue({
                label: localStrings.firstScan,
                value: formatApiDate(bagDetails?.bag?.bag_history?.[0]?.created_at),
              })}
            {!_.isEmpty(bagDetails?.bag?.bag_history?.[0]?.created_at) &&
              LabelAndValue({
                label: localStrings.lastScan,
                value: formatApiDate(bagDetails?.bag?.bag_history?.[0]?.created_at),
              })}
            {LabelAndValue({
              label: localStrings.location,
              value: bagDetails?.area?.name || "",
            })}
          </View>
          {/* <Image
        source={images.Scanner}
        resizeMode="stretch"
        style={styles.inlineStyle3}
      /> */}
          {!_.isEmpty(bagDetails?.bag?.bag_history) && (
            <TextWrapper color="#7D7D7D" style={styles?.transactionStyle}>
              {localStrings.transactionHistory}
            </TextWrapper>
          )}
          <Timeline
            timelineData={
              mapTransactionTimeLine(bagDetails?.bag?.bag_history) || []
            }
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
              getBagDetailsLazy();
            }}
            withTimeOut={false}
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
              style={{
                ...styles.button,
                ...(isDisabled || getISDeliveredDisable()
                  ? { backgroundColor: "grey" }
                  : { backgroundColor: "#002788" }),
              }}
              textColor="white"
              onPress={() => {
                setWarning(true);
              }}
            >
              <TextWrapper color="white">
                {localStrings.deliveredbtn}
              </TextWrapper>
            </Button>
          ) : (
            <></>
          )}

          {withRushBtn ? (
            <Button
              disabled={getISRushedDisable()}
              customStyle={{
                ...styles.button,
                ...(isDisabled || getISRushedDisable()
                  ? {
                      backgroundColor: "lightGrey",
                      borderColor: "grey",
                      borderWidth: 1,
                    }
                  : {
                      backgroundColor: "white",
                      borderColor: "#002788",
                      borderWidth: 1,
                    }),
              }}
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

  inlineStyle1: { justifyContent: "center", alignItems: "center", marginTop: 150, },
  inlineStyle2: { width: 70, height: 70 },
  inlineStyle3: { width: "100%", marginBottom: 10 },
});

//make this component available to the app
export default StoreBagDetails;
