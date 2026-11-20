import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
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

const useScanner = (
  activeTab: string,
  type: string,
  showToast: (success: boolean, message?: string) => void,
  lostRequestNumberParam?: string,
  sectionStoreParams?: {
    sectionID?: string;
    status?: string;
  },
  params?: {
    flight_id?: string;
    user_id?: string;
    beltName?: string;
    flight_date?: string;
    status?: string;
    isMisrouted?: boolean;
    airportId?: string;
  },
) => {
  const navigate = useNavigation<any>();
  const dispatch = useDispatch<any>();
  const [data, setData] = useState("");
  const navigation = useNavigation<BagNotExistedBeforeScreenNavigationProp>();

  const [lostRequestNumber, setLostRequestNumber] = useState("");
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
      if (lostRequestNumberParam) {
        return lostRequestNumberParam;
      }
      const data = (await LostRequestService.createLostRequest()) as any;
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
      try {
        const result = await LostRequestService.lostRequestsAssign({
          bagTagNumber: args.bagTagNumber,
          lostRequestNumber: requestId,
          isMisrouted: params?.isMisrouted,
          airportId: params?.airportId,
        });

        setLostRequestNumber((data as any)?.data?.pk);
        showToast(true);
        return result;
      } catch (err: any) {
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
        const result = await StoreService.addBagToSection({
          areaId: sectionStoreParams?.sectionID || "",
          bagId: args.bagTagNumber,
          status: sectionStoreParams?.status,
        });
        showToast(true);
      } catch (err: any) {
        if (err?.status == 300) {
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
        } else if (err?.status == 305) {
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
      }
    }
  }, [result]);

  return { data, startSessionHandler, lostBagsHandler, lostRequestNumber };
};
export default useScanner;
