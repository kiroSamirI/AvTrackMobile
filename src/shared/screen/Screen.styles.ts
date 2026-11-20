import { ViewStyle, StyleSheet } from "react-native";
import { ExtendedTheme } from "@react-navigation/native";
import { responsiveStyles } from "utils/responsiveness/responsive";

type ScreenStyle = {
  container: ViewStyle;
  whiteControlsContainer: ViewStyle;
  gradientControlsContainer: ViewStyle;
  headerControlsContainer: ViewStyle;
  controlsContainer: ViewStyle;
  helpButton: ViewStyle;
  row: ViewStyle;
};

export default (theme: ExtendedTheme) => {
  const { colors } = theme;
  return StyleSheet.create<ScreenStyle>({
    container: {},
    helpButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.background,
      padding: 10,
      borderRadius: 50,
    },
    controlsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: responsiveStyles.scaleSize(14),
    },
    gradientControlsContainer: {
      height: 95,
      justifyContent: "flex-end",
    },
    whiteControlsContainer: {
      justifyContent: "flex-end",
      height: responsiveStyles.height(12),
      width: "100%",
      backgroundColor: colors.whiteBackground,
    },
    headerControlsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    row: {
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "row",
    },
  });
};
