//import liraries
import {
  BottomSheetModal as BottomSheetModalOriginal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import React, { RefObject, useCallback, useEffect, useMemo } from "react";
import { StyleSheet } from "react-native";
import Logger from "utils/Logger";

// create a component
const BottomSheetModal = ({
  children,
  bottomSheetModalRef,
  enableClose,
  autoOpen = true,
  snapPoints: externalSnapPoints,
}: {
  children: React.ReactNode;
  bottomSheetModalRef: RefObject<BottomSheetModalMethods>;
  enableClose: boolean;
  index?: number;
  autoOpen?: boolean;
  snapPoints?: string[];
}) => {
  // const bottomSheetModalRef = useRef({ present: () => {}, dismiss: () => {} });

  // variables
  const snapPoints = useMemo(() => ["25%", "50%", "70%", "100%"], []);

  // callbacks
  useEffect(() => {
    if (bottomSheetModalRef.current) {
      autoOpen && bottomSheetModalRef.current?.present();
      // bottomSheetModalRef.current.
    }
  }, []);
  const handleSheetChanges = useCallback((index: number) => {
    Logger.debug("modal", "handleSheetChanges", index);
  }, []);
  return (
    <BottomSheetModalProvider>
      <BottomSheetModalOriginal
        ref={bottomSheetModalRef}
        index={0}
        stackBehavior="replace"
        snapPoints={externalSnapPoints ? externalSnapPoints : snapPoints}
        onChange={handleSheetChanges}
        style={styles.bottomSheet}
        enablePanDownToClose={enableClose}
      >
        {children}
      </BottomSheetModalOriginal>
    </BottomSheetModalProvider>
  );
};

// define your styles
const styles = StyleSheet.create({
  bottomSheet: {
    backgroundColor: "grey",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    // zIndex: 10000,
    position: "relative",
    elevation: 15,
    borderTopLeftRadius: 20, // Increase the radius as desired
    borderTopRightRadius: 20, // Increase the radius as desired
    overflow: "hidden", // Ensure children respect the border radius
  },
});

//make this component available to the app
export default BottomSheetModal;
