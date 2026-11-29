import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useNotExistedBagsRedirection from "./useNotExistedBagsRedirection";
import { BagsService } from "@services/Apis/Bags";
import { LostRequestService } from "@services/Apis/lostRequests";
import { StoreService } from "@services/Apis/store";
import useScannerUnitech from "./useScannerUnitech";
import { SCREENS } from "@shared-constants";
import { setUserBelt, setUserBeltError } from "utils/store/slices/scanBelt";
import { GetQRService } from "@services/Apis/qrGates";
import { BagNotExistedBeforeScreenNavigationProp } from "navigation";
import { RootState } from "utils/store";
import Logger from "utils/Logger";
import { localStrings } from "shared/localization";

const useScanner = (
  activeTab: string,
  type: string,
  showToast: (success: boolean, message?: string) => void,
  lostRequestNumberParam?: string,
  sectionStoreParams?: {
    sectionID?: string;
    status?: string;
    flightId?: string;
    airlineId?: string;
  },
  params?: {
    flight_id?: string;
    user_id?: string;
    beltName?: string;
    flight_date?: string;
    status?: string;
    isMisrouted?: boolean;
    airportId?: string;
    airlineId?: string;
    originalAirline?: string;
    originalFlight?: string;
    passengerName?: string;
    organization?: string;
  },
) => {
  const navigate = useNavigation<any>();
  const dispatch = useDispatch<any>();
  const [data, setData] = useState("");
  const navigation = useNavigation<BagNotExistedBeforeScreenNavigationProp>();

  const [lostRequestNumber, setLostRequestNumber] = useState("");
  const sessionIdRef = useRef(lostRequestNumberParam ?? "");
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const { redirect, redirectAirline } = useNotExistedBagsRedirection({
    assignDestination: type?.toLocaleLowerCase().includes("store")
      ? "store"
      : "rush",
    showToast,
  });
  const {
    error: userBeltError,
    isLoading,
    userBelt,
  } = useSelector((state: RootState) => state.belt.belt);
  const deliverStoreHandler = useCallback(async (args: { code: string }) => {
    try {
      const response = await BagsService.getBagsByStatusORByID({
        bag_tag_no: args.code,
        page: 1,
      });
      const payload = response as any;
      const bags = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data?.data)
        ? payload.data.data
        : Array.isArray(payload?.data)
        ? payload.data
        : payload?.pk
        ? [payload]
        : [];
      const bag = bags[0];
      const bagId = bag?.pk || bag?.bag?.pk;
      if (!bagId) {
        showToast(false, `${args.code}`);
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
      Logger.error("useScanner", "deliverStoreHandler", { err });
      showToast(false, err?.data?.message ?? err?.message);
    }
  }, [params?.passengerName, params?.organization]);

  const reStoreHandler = useCallback(async (args: { code: string }) => {
    try {
      await StoreService.reStoreBag({ bagTagNo: args.code });
      showToast(true, args.code);
    } catch (err: any) {
      Logger.error("useScanner", "reStoreHandler", { err });
      showToast(false, err?.data?.message ?? err?.message);
    }
  }, []);

  const qrHandler = useCallback(async (args: { code: string }) => {
    try {
      const response = await GetQRService.getQR({ qrValue: args.code });
      dispatch(setUserBelt(response));

      navigate.navigate(SCREENS.SUCCESSQRGATE, {
        success: true,
        type: type === "scanCar" ? "scanCar" : "scanBelt",
        belt: userBelt,
      });
    } catch (err: any) {
      Logger.error("useScanner", { err });
      dispatch(setUserBeltError(err));
      showToast(false, err?.message ?? err?.data?.message);
      // navigate.navigate(SCREENS.SUCCESSQRGATE, {
      //   success: false,
      //   type: "scanBelt",
      // });
    }
  }, [type]);

  const assignBagHandler = useCallback(async (args: { code: string }) => {
    try {
      await BagsService.assignBagToFlight({
        bag_tag_no: args.code,
        flight_date: params?.flight_date,
        flight_id: params?.flight_id,
        status: params?.status,
        beltName: params?.beltName,
        user_id: params?.user_id,
      });
      showToast(true);
    } catch (err: any) {
      showToast(false, err?.data?.message);
      Logger.error("useScanner", "assignBagHandler", { err });
    }
  }, []);

  const startSessionHandler = useCallback(async () => {
    try {
      if (sessionIdRef.current) {
        return sessionIdRef.current;
      }
      const data = (await LostRequestService.createLostRequest()) as any;
      sessionIdRef.current = data?.pk ?? "";
      setLostRequestNumber(data?.pk);
      return data?.pk;
    } catch (err: any) {
      Logger.error("useScanner", "Start session failed", { err });
    }
    return null;
  }, []);

  const assignBagToUnloaded = useCallback(async (args: { code: string }) => {
    try {
      Logger.debug("useScanner", args?.code);
      const data = await BagsService.assignBagToUnloaded({
        flight_id: params?.flight_id,
        bag_tag_no: args.code,
      });
      showToast(true);
      setTimeout(() => {
        navigate.pop(2);
      }, 200);
      // return data?.pk;
    } catch (err: any) {
      Logger.error("useScanner", "Assign bag to unloaded failed", { err });
      showToast(false, err?.message ?? err?.data?.message);
    }
  }, []);
  //REVISIT
  const lostBagsHandler = useCallback(
    async (args: { bagTagNumber: string; requestId: string }) => {
      const sessionId =
        args.requestId ||
        sessionIdRef.current ||
        (await startSessionHandler());
      try {
        const currentParams = paramsRef.current;
        const result = await LostRequestService.lostRequestsAssign({
          bagTagNumber: args.bagTagNumber,
          lostRequestNumber: sessionId,
          isMisrouted: currentParams?.isMisrouted,
          airportId: currentParams?.airportId,
          flightId: currentParams?.flight_id,
          airlineId: currentParams?.airlineId,
          originalAirline: currentParams?.originalAirline,
          originalFlight: currentParams?.originalFlight,
        });

        setLostRequestNumber((data as any)?.data?.pk);
        showToast(true);
        return result;
      } catch (err: any) {
        const current = paramsRef.current;
        if ((err?.status == 300 || err?.status == 305) && current?.flight_id) {
          if (!current.originalAirline?.trim() || !current.originalFlight?.trim()) {
            showToast(false, localStrings.empty);
            return null;
          }
          try {
            await LostRequestService.assignNotExistedBagAsRush({
              bagTagNo: args.bagTagNumber,
              flightId: current.flight_id,
              lostRequestId: sessionId,
              airline: current.airlineId,
              isMisrouted: current.isMisrouted,
              airportId: current.airportId,
              originalAirline: current.originalAirline,
              originalFlight: current.originalFlight,
            });
            showToast(true);
          } catch (assignError: any) {
            showToast(false, assignError?.data?.message);
          }
          return null;
        }
        if (err?.status == 305) {
          // redirectAirline({
          //   extraProps: {
          //     showToast,
          //     bagTagNo: args?.bagTagNumber,
          //     flightId: "",
          //     lostRequestId: props?.lostRequestNumber,
          //   },
          // });
          navigation.navigate(SCREENS.NOTESISTEDBEFOREAIRLINE, {
            destination: type?.toLocaleLowerCase()?.includes("store")
              ? "store"
              : "rush",
            extraProps: {
              showToast,
              bagTagNo: args?.bagTagNumber,
              flightId: "",
              lostRequestId: lostRequestNumber,
            },
            showToast,
          } as any);
        }
        if (err?.status == 300) {
          redirect({
            extraProps: {
              showToast,
              bagTagNo: args?.bagTagNumber,
              flightId: "",
              lostRequestId: lostRequestNumber,
            },
            airlineId: err?.data?.["airline_id"],
          });
        } else {
          showToast(false, err?.data?.message);
        }
      }
      return null;
    },
    [],
  );

  const addBagToSectionStoreHandler = useCallback(
    async (args: { bagTagNumber: string }) => {
      try {
        await StoreService.intakeBag({
          areaId: sectionStoreParams?.sectionID || "",
          bagTagNo: args.bagTagNumber,
          status: sectionStoreParams?.status,
          flightId: sectionStoreParams?.flightId,
          airlineId: sectionStoreParams?.airlineId,
        });
        showToast(true);
      } catch (err: any) {
        if (err?.status == 300 && !sectionStoreParams?.flightId) {
          redirect({
            extraProps: {
              bagTagNo: args?.bagTagNumber,
              areaId: sectionStoreParams?.sectionID,
              flightId: "",
            },
            airlineId: err?.data?.["airline_id"],
          });
        } else if (err?.status == 303) {
          navigate.navigate(SCREENS.STOREBAGDETAILS, {
            submitBtnStatus: "DELIVERED",
            bag: err?.data?.data?.bag,
            storeBagId: err?.data?.data?.pk,
          });
        } else if (err?.status == 305 && !sectionStoreParams?.flightId) {
          // redirectAirline({
          //   extraProps: {
          //     showToast,
          //     bagTagNo: args?.bagTagNumber,
          //     flightId: "",
          //     areaId: props?.sectionStoreParams?.sectionID,
          //   },
          // });
          navigation.navigate(SCREENS.NOTESISTEDBEFOREAIRLINE, {
            destination: type?.toLocaleLowerCase()?.includes("store")
              ? "store"
              : "rush",
            extraProps: {
              showToast,
              bagTagNo: args?.bagTagNumber,
              flightId: "",
              areaId: sectionStoreParams?.sectionID,
            },
            showToast,
          } as any);
        } else if (err?.status == 422) {
          showToast(false, err?.data?.message ?? "Out Of Capacity");
        } else {
          showToast(false, err?.data?.message);
        }
      }
    },
    [],
  );
  const { scannedData: result, resetScanData } = useScannerUnitech();
  let requestId = "";
  useEffect(() => {
    if (activeTab === "scanQr") {
      if (type === "LOSTBAGS") {
        (async () => {
          const result = await startSessionHandler();
          // setLostRequestNumber(result);
          requestId = result;
        })();
      }
    }

    if (result) {
      setData(result);
      resetScanData();
      if (type === "LOSTBAGS") {
        (async () => {
          await lostBagsHandler({
            bagTagNumber: result,
            requestId: requestId,
          });
        })();
      } else if (type === "scanBelt" || type === "scanCar") {
        qrHandler({ code: result });
      } else if (type === "assignBags") {
        assignBagHandler({ code: result });
      } else if (type === "addBagToSectionStore") {
        addBagToSectionStoreHandler({ bagTagNumber: result });
      } else if (type === "unloaded") {
        (async () => {
          await assignBagToUnloaded({ code: result });
        })();
      } else if (type === "deliverStore") {
        deliverStoreHandler({ code: result });
      } else if (type === "reStore") {
        reStoreHandler({ code: result });
      }
    }
  }, [result]);

  return { data, startSessionHandler, lostBagsHandler, lostRequestNumber };
};
export default useScanner;
