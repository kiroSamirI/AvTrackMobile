import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import { MutableRefObject, useEffect } from "react";
import useKeyboardInfo from "./UseKeyboardInfo";
import Logger from "utils/Logger";

export const useAutoAdjustModal = ({
  modalRef,
}: {
  modalRef: MutableRefObject<BottomSheetModalMethods | null>;
}) => {
  const { keyboardHeight } = useKeyboardInfo();
  useEffect(() => {
    Logger.debug("useAutoAdjustModal", { keyboardHeight });
    if (keyboardHeight) {
      modalRef?.current?.present();
    }
  }, [keyboardHeight, modalRef]);
};
