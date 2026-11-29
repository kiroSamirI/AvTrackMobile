/* eslint-disable camelcase */
import { useNavigation } from "@react-navigation/native";
import { BagsService } from "@services/Apis/Bags";
import { LostRequestService } from "@services/Apis/lostRequests";
import { StoreService } from "@services/Apis/store";
import { SCREENS } from "@shared-constants";
import { useCallback, useEffect, useState } from "react";
import HoneywellScanner from "react-native-honeywell-scanner-v2";
import { useDispatch, useSelector } from "react-redux";
import { getscanBelt } from "utils/store/actions/scanBelt";
import { RootState } from "utils/store";
import useNotExistedBagsRedirection from "./useNotExistedBagsRedirection";
import Logger from "utils/Logger";

const UseHoneyWellScan = (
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
  },
) => {
  const navigate = useNavigation<any>();
  const dispatch = useDispatch<any>();
  const [data, setData] = useState("");
  const [lostRequestNumber, setLostRequestNumber] = useState("");
  const { error, isLoading, userBelt } = useSelector(
    (state: RootState) => state.belt.belt,
  );
  const { redirect } = useNotExistedBagsRedirection({
    assignDestination: type?.toLocaleLowerCase().includes("store")
      ? "store"
      : "rush",
  });

  const qrHandler = useCallback(async (args: { code: string }) => {
    Logger.debug("useHoneyWellScan", 'QR handler params',{ params });
    // try {
    //   const result = dispatch(getscanBelt(args.code));
    //   navigate.navigate(SCREENS.SUCCESSQRGATE, {
    //     success: true,
    //     type: "scanBelt",
    //     belt: result?.data,
    //   });
    //   return result;
    // } catch (err) {
    //   // navigate.navigate(SCREENS.SUCCESSQRGATE, {
    //   //   success: false,
    //   //   type: "scanBelt",
    //   // });
    //   console.log("getQR", { err });
    //   return Promise.reject(err);
    // }
    const result = dispatch(getscanBelt(args.code));
    Logger.debug("useHoneyWellScan", '>>>', {result})
  }, []);

  const assignBagHandler = useCallback(async (args: { code: string }) => {
    Logger.debug("useHoneyWellScan", { params });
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
    } catch (err) {
      showToast(false);
      Logger.error("useHoneyWellScan", "assignBagHandler", { err });
    }
  }, []);

  const startSessionHandler = useCallback(async () => {
    try {
      if (lostRequestNumberParam) {
        return lostRequestNumberParam;
      }
      const data = (await LostRequestService.createLostRequest()) as any;
      setLostRequestNumber(data?.pk);
      Logger.debug("useHoneyWellScan", "Start session result", { data }, data?.pk);
      return data?.pk;
    } catch (err: any) {
      Logger.error("useHoneyWellScan", "Start session result", { err });
    }
    return null;
  }, []);

  const lostBagsHandler = useCallback(
    async (args: { bagTagNumber: string; requestId: string }) => {
      try {
        Logger.debug("useHoneyWellScan", { lostRequestNumber }, { args });
        const result = await LostRequestService.lostRequestsAssign({
          bagTagNumber: args.bagTagNumber,
          lostRequestNumber: lostRequestNumber,
        });

        Logger.debug("useHoneyWellScan", "Lost bags handler result", { data });
        setLostRequestNumber((data as any)?.data?.pk);
        showToast(true);
      } catch (err: any) {
        if (err?.status == 300) {
          redirect({
            extraProps: {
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
        } else if (err?.status == 422) {
          showToast(false, err?.data?.message ?? "Out Of Capacity");
        } else {
          showToast(false, err?.data?.message);
        }
      }
      return null;
    },
    [],
  );
  // useEffect(() => {
  //   if (!HoneywellScanner.isInitialized()) {
  //     HoneywellScanner.initialize();
  //   }
  // }, []);

  useEffect(() => {
    if (activeTab === "scanQr") {
      let requestId = "";
      if (type === "LOSTBAGS") {
        (async () => {
          const result = await startSessionHandler();
          setLostRequestNumber(result);
          requestId = result;
        })();
      }
      if (HoneywellScanner.isCompatible) {
        HoneywellScanner.startReader()
          .then((claimed: boolean) => {
            Logger.debug("useHoneyWellScan", 
              claimed ? "Barcode reader is claimed" : "Barcode reader is busy",
            );
            HoneywellScanner.onBarcodeReadSuccess((event: any) => {
              Logger.debug("useHoneyWellScan", 
                "Received data",
                event.data,
                type === "LOSTBAGS",
                lostRequestNumber,
                requestId,
              );
              setData(event.data);
              if (type === "LOSTBAGS") {
                (async () => {
                  await lostBagsHandler({
                    bagTagNumber: event.data,
                    requestId: requestId,
                  });
                })();
              } else if (type === "scanBelt" || type === "scanCar") {
                qrHandler({ code: event.data });
              } else if (type === "assignBags") {
                assignBagHandler(event.data);
              } else if (type === "addBagToSectionStore") {
                addBagToSectionStoreHandler({ bagTagNumber: event.data });
              }
            });
          })
          .catch((e: any) => {
            Logger.debug("useHoneyWellScan", e);
          });

        return () => {
          HoneywellScanner.stopReader().then(() => {
            HoneywellScanner.offBarcodeReadSuccess();
          });
        };
      }
    }
    return undefined;
  }, []);

  return { data, startSessionHandler, lostBagsHandler, lostRequestNumber };
};
export { UseHoneyWellScan };
