/* eslint-disable camelcase */
import fonts from "@fonts";
import { useNavigation } from "@react-navigation/native";
import { BagsService } from "@services/Apis/Bags";
import { LostRequestService } from "@services/Apis/lostRequests";
import { GetQRService, QrBody } from "@services/Apis/qrGates";
import { StoreService } from "@services/Apis/store";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import { SCREENS } from "@shared-constants";
import React, { useCallback, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { View, Text, StyleSheet } from "react-native";
import { CodeField, Cursor } from "react-native-confirmation-code-field";
import { useDispatch, useSelector } from "react-redux";
import useNotExistedBagsRedirection from "shared/Hooks/useNotExistedBagsRedirection";
import { localStrings } from "shared/localization";
import { useApiState } from "utils/hooks";
import { RootState } from "utils/store";
import { setUserBelt, setUserBeltError } from "utils/store/slices/scanBelt";
import Logger from "utils/Logger";
const CELL_COUNT = 10;

const ManualInputs = (props: {
  type: string;
  sectionStoreParams?: {
    sectionID: string;
    status: string;
    sectionName?: string;
    flightId?: string;
    airlineId?: string;
  };
  showToast: (success: boolean, message?: string) => void;
  lostRequestNumber: string;
  params?: {
    pk?: string;
    flightId?: string;
    user_id?: string;
    beltName?: string;
    flight_date?: string;
    status?: string;
    isMisrouted?: boolean;
    airportId?: string;
    airlineId?: string;
    pk?: string;
    originalAirline?: string;
    originalFlight?: string;
    passengerName?: string;
    organization?: string;
  };
  setSuccess?: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const { params, showToast } = props;
  const paramsRef = useRef(props.params);
  paramsRef.current = props.params;
  const lostRequestRef = useRef(props.lostRequestNumber);
  lostRequestRef.current = props.lostRequestNumber;
  const navigate = useNavigation<any>();
  const dispatch = useDispatch();

  const { error, isLoading, userBelt } = useSelector(
    (state: RootState) => state.belt.belt,
  );
  const { redirect, redirectAirline } = useNotExistedBagsRedirection({
    assignDestination: props?.type?.toLocaleLowerCase().includes("store")
      ? "store"
      : "rush",
    showToast: props.showToast,
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
    resetField,
  } = useForm();

  const lostBagsHandler = useCallback(
    async (args: { bagTagNumber: string; requestId?: string }) => {
      const currentParams = paramsRef.current;
      try {
        const result = await LostRequestService.lostRequestsAssign({
          bagTagNumber: args.bagTagNumber,
          lostRequestNumber: lostRequestRef.current,
          isMisrouted: currentParams?.isMisrouted,
          airportId: currentParams?.airportId,
          flightId: currentParams?.pk,
          airlineId: currentParams?.airlineId,
          originalAirline: currentParams?.originalAirline,
          originalFlight: currentParams?.originalFlight,
        });
        props.showToast(true);
        // setSuccess?.(true)
        return result;
      } catch (err) {
        const error = err as any;
        if (
          (error?.status == 300 || error?.status == 305) &&
          currentParams?.pk
        ) {
          if (
            !currentParams.originalAirline?.trim() ||
            !currentParams.originalFlight?.trim()
          ) {
            props.showToast(false, localStrings.empty);
            return null;
          }
          try {
            await LostRequestService.assignNotExistedBagAsRush({
              bagTagNo: args.bagTagNumber,
              flightId: currentParams?.pk,
              lostRequestId: lostRequestRef.current,
              airline: currentParams?.airlineId,
              isMisrouted: currentParams?.isMisrouted,
              airportId: currentParams?.airportId,
              originalAirline: currentParams?.originalAirline,
              originalFlight: currentParams?.originalFlight,
            });
            props.showToast(true);
          } catch (assignError: any) {
            props.showToast(false, assignError?.data?.message);
          }
          return null;
        }
        if (error?.status == 300) {
          redirect({
            extraProps: {
              showToast: props.showToast,
              bagTagNo: args?.bagTagNumber,
              flightId: "",
              lostRequestId: props?.lostRequestNumber,
              isMisrouted: props?.params?.isMisrouted,
              airportId: props?.params?.airportId,
            },
            airlineId: error?.data?.["airline_id"],
          });
          props.showToast(true);
        } else if (error?.status == 305) {
          // redirectAirline({
          //   extraProps: {
          //     showToast: props.showToast,
          //     bagTagNo: args?.bagTagNumber,
          //     flightId: "",
          //     lostRequestId: props?.lostRequestNumber,
          //   },
          // });
          navigate.navigate(SCREENS.NOTESISTEDBEFOREAIRLINE, {
            destination: props?.type?.toLocaleLowerCase()?.includes("store")
              ? "store"
              : "rush",
            extraProps: {
              showToast: props.showToast,
              bagTagNo: args?.bagTagNumber,
              flightId: "",
              lostRequestId: props?.lostRequestNumber,
              isMisrouted: props?.params?.isMisrouted,
              airportId: props?.params?.airportId,
            },
            showToast,
          });
        } else {
          props.showToast(false, error?.data?.message);
        }

        return null;
      }
    },
    [],
  );

  const addBagToSectionStoreHandler = useCallback(
    async (args: { bagTagNumber: string }) => {
      try {
        await StoreService.intakeBag({
          areaId: props?.sectionStoreParams?.sectionID || "",
          bagTagNo: args.bagTagNumber,
          status: props?.sectionStoreParams?.status,
          flightId: props?.sectionStoreParams?.flightId,
          airlineId: props?.sectionStoreParams?.airlineId,
        });
        props.showToast(true);
      } catch (err) {
        const error = err as any;
        if (error?.status == 300 && !props?.sectionStoreParams?.flightId) {
          redirect({
            extraProps: {
              showToast: props.showToast,
              bagTagNo: args?.bagTagNumber,
              areaId: props?.sectionStoreParams?.sectionID,
              flightId: "",
            },
            airlineId: error?.data?.["airline_id"],
          });
          props.showToast(true);
        } else if (error?.status == 303) {
          navigate.navigate(SCREENS.STOREBAGDETAILS, {
            submitBtnStatus: "DELIVERED",
            bag: error?.data?.data?.bag,
            storeBagId: error?.data?.data?.pk,
          });
        } else if (error?.status == 305 && !props?.sectionStoreParams?.flightId) {
          navigate.navigate(SCREENS.NOTESISTEDBEFOREAIRLINE, {
            destination: props?.type?.toLocaleLowerCase()?.includes("store")
              ? "store"
              : "rush",
            extraProps: {
              showToast: props.showToast,
              bagTagNo: args?.bagTagNumber,
              flightId: "",
              areaId: props?.sectionStoreParams?.sectionID,
            },
            showToast,
          });
        } else if (error?.status == 422) {
          props.showToast(false, error?.data?.message ?? "Out Of Capacity");
        } else {
          props.showToast(false, error?.data?.message);
        }
      }
    },
    [],
  );
  const assignBagToUnloaded = useCallback(async (args: { code: string }) => {
    try {
      Logger.debug("Scanning", args?.code, params);
      const data = await BagsService.assignBagToUnloaded({
        flight_id: params?.flightId,
        bag_tag_no: args.code,
      });
      showToast(true);
      setTimeout(() => {
        navigate.pop(2);
      }, 200);
      // return data?.pk;
    } catch (err) {
      const error = err as any;
      Logger.error("Scanning", "Assign bag to unloaded failed", { err: error });
      showToast(false, error?.message ?? error?.data?.message);
    }
  }, []);
  const assignBagHandler = useCallback(async (args: { code: string }) => {
    Logger.debug("Scanning", { params });
    try {
      await BagsService.assignBagToFlight({
        bag_tag_no: args.code,
        flight_date: params?.flight_date,
        flight_id: params?.pk,
        status: params?.status,
        beltName: params?.beltName,
        user_id: params?.user_id,
      });
      showToast(true);
    } catch (err) {
      const error = err as any;
      Logger.debug("Scanning", error);
      showToast(false, error?.data?.message);
      Logger.error("Scanning", "assignBagHandler", { err: error });
    }
  }, []);

  const qrHandler = useCallback(async (args: { code: string }) => {
    if (props?.type === "LOSTBAGS") {
      await lostBagsHandler({ bagTagNumber: args.code });
    } else if (props?.type === "assignBags") {
      await assignBagHandler(args);
    } else if (props?.type === "scanBelt" || props?.type === "scanCar") {
      // dispatch(getscanBelt(args.code));

      try {
        const response = await GetQRService.getQR({ qrValue: args.code });
        dispatch(setUserBelt(response));

        navigate.navigate(SCREENS.SUCCESSQRGATE, {
          success: true,
          type: props?.type === "scanCar" ? "scanCar" : "scanBelt",
          belt: userBelt,
        });
      } catch (err) {
        const error = err as any;
        dispatch(setUserBeltError(error));
        showToast(false, error?.message ?? error?.data?.message);
        // navigate.navigate(SCREENS.SUCCESSQRGATE, {
        //   success: false,
        //   type: "scanBelt",
        // });
      }
    } else if (props?.type === "addBagToSectionStore") {
      addBagToSectionStoreHandler({ bagTagNumber: args.code });
    } else if (props?.type === "unloaded") {
      (async () => {
        await assignBagToUnloaded({ code: args.code });
      })();
    } else if (props?.type === "reStore") {
      try {
        await StoreService.reStoreBag({ bagTagNo: args.code });
        showToast(true, args.code);
      } catch (err: any) {
        showToast(false, err?.data?.message ?? err?.message);
      }
    } else if (props?.type === "deliverStore") {
      try {
        const response = await BagsService.getBagsByStatusORByID({
          bag_tag_no: args.code,
          page: 1,
        });
        const payload = response as any;
        const bags = Array.isArray(payload?.data?.data)
          ? payload.data.data
          : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
          ? payload
          : [];
        const bagId = bags[0]?.pk || bags[0]?.bag?.pk;
        if (!bagId) {
          showToast(false, args.code);
          return;
        }
        await BagsService.bagsUpdateStatus({
          bagId: String(bagId),
          status: "DELIVERED",
          passengerName: params?.passengerName,
          organization: params?.organization,
        });
        showToast(true, args.code);
      } catch (err: any) {
        showToast(false, err?.data?.message ?? err?.message);
      }
    }

    resetField("code");
  }, []);
  //012467112888
  // 0124d3d5777
  /**
 *login with store@mail.com
123123123

Store qr code is 7200085924
 */
  // useEffect(() => {
  //   console.log("effect block", { error, isLoading, userBelt });

  //   if (!isLoading && _.isEmpty(error) && !_.isEmpty(userBelt)) {
  //     console.log("effect block - inside success if", {
  //       error,
  //       isLoading,
  //       userBelt,
  //     });

  //   navigate.navigate(SCREENS.SUCCESSQRGATE, {
  //     success: true,
  //     type: "scanBelt",
  //     belt: userBelt,
  //   });
  // }

  //   if (!_.isEmpty(error)) {
  // navigate.navigate(SCREENS.SUCCESSQRGATE, {
  //   success: false,
  //   type: "scanBelt",
  // });
  //     console.log("getQR", { error });
  //   }
  // }, [error, isLoading]);

  const { lazyApiCall: _qrHandler } = useApiState<QrBody>({
    apiCall: qrHandler as any,
    isLazy: true,
  });
  return (
    <View style={styles.root}>
      <TextWrapper
        fontFamily={fonts.poppins.semiBold}
        style={styles.inlineStyle1}
        color="white"
      >
        {props.type === "unloaded" || props?.type === "LOSTBAGS"
          ? localStrings.enter10digitBarcode
          : localStrings.enter10digit}
      </TextWrapper>
      <Controller
        control={control}
        rules={{ required: true, minLength: CELL_COUNT, maxLength: CELL_COUNT }}
        render={({ field: { onChange, value } }) => (
          <CodeField
            value={value}
            cellCount={CELL_COUNT}
            rootStyle={styles.codeFieldRoot}
            onChangeText={(code) => {
              onChange(code);
              if (code.length === CELL_COUNT) {
                handleSubmit(_qrHandler)();
              }
            }}
            // keyboardType="number-pad"
            textContentType="oneTimeCode"
            renderCell={({ index, symbol, isFocused }) => (
              <View
                key={index}
                style={[styles.cell, isFocused && styles.focusCell]}
              >
                <Text style={styles.cellText}>
                  {symbol || (isFocused ? <Cursor /> : null)}
                </Text>
              </View>
            )}
          />
        )}
        name="code"
        defaultValue=""
      />
      {errors.code && (
        <Text style={styles.errorText}>{localStrings.required}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    marginHorizontal: 26,
  },
  codeFieldRoot: {
    marginTop: 20,
  },
  cell: {
    width: 32,
    height: 40,
    lineHeight: 38,
    fontSize: 24,
    borderWidth: 1,
    borderColor: "grey",
    textAlign: "center",
    margin: 8,
    marginHorizontal: 2,
    borderRadius: 8,
  },
  focusCell: {
    borderColor: "#FFFFFF",
    borderWidth: 1,
  },
  cellText: {
    fontSize: 24,
    textAlign: "center",
    fontFamily: fonts.poppins.medium,
    color: "#FFFFFF",
  },
  errorText: {
    color: "red",
    marginTop: 10,
  },

  inlineStyle1: { fontSize: 20, marginHorizontal: 1, textAlign: "center" },
});

//make this component available to the app
export default ManualInputs;
