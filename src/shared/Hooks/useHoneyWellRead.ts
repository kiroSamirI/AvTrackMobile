import { useEffect, useState } from "react";
import HoneywellScanner from "react-native-honeywell-scanner-v2";
import Logger from "utils/Logger";
const UseHoneyWellRead = (onChangeText: (value: string) => void) => {
  const [data, setData] = useState("");

  useEffect(() => {
    if (HoneywellScanner.isCompatible) {
      HoneywellScanner.startReader().then((claimed: boolean) => {
        Logger.debug("useHoneyWellRead", 
          claimed ? "Barcode reader is claimed" : "Barcode reader is busy",
        );
        HoneywellScanner.onBarcodeReadSuccess((event: any) => {
          Logger.debug("useHoneyWellRead", "Received data", event.data);
          setData(event.data);
          onChangeText(event.data);
        });
      });

      return () => {
        HoneywellScanner.stopReader().then(() => {
          HoneywellScanner.offBarcodeReadSuccess();
        });
      };
    }
    return undefined;
  }, []);

  return { data };
};
export { UseHoneyWellRead };
