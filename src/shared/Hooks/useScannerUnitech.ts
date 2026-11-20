import React, { useEffect } from "react";
import { NativeEventEmitter, NativeModules } from "react-native";
import Logger from "utils/Logger";
const { ScannerModule } = NativeModules;

const useScannerUnitech = () => {
  const [scannedData, setScannedData] = React.useState("");
  const resetScanData = () => setScannedData("");
  useEffect(() => {
    ScannerModule?.startService?.();
    const eventEmitter = new NativeEventEmitter(ScannerModule);
    const subscription = eventEmitter.addListener(
      "onBarcodeScanned",
      (data) => {
        setScannedData(data);
      },
    );
    Logger.debug("useScannerUnitech", scannedData);
    return () => {
      subscription.remove();
      resetScanData();
    };
  }, [scannedData]);
  return { scannedData, resetScanData };
};
export default useScannerUnitech;
