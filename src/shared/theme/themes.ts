import { Image, ImageSourcePropType } from "react-native";
import { DefaultTheme, ExtendedTheme } from "@react-navigation/native";
import error from "../../assets/images/error.png";
import avLogo from "../../assets/images/avLogo.png";
import emptyState from "../../assets/images/emptyState.png";
import Scanner from "../../assets/images/Scanner.png";
// import Share from "../../assets/images/share.png";
import bell from "../../assets/images/Bell.png"
import warn from "../../assets/images/warn.png"
import loadingLottie from "../../assets/lottie/loading.json";
import successStateLottie from "../../assets/lottie/success-lottie.json";
import scanLottie from "../../assets/lottie/scan1.json";

export const palette = {
  primary: "#002788",
  secondary: "#ff6a00",
  inActiveIcon: "#7D7D7D",
  activeIcon: "#002788",
  background: "#f6f8fa",
  lightGray: "#F9F9F9",
  mediumGray: "#C7C7C7",
  blackNeutral:"#040404",
  darkGray: "#4B4B4B",
  white: "#fff",
  black: "#101214",
  button: "#1c1e21",
  shadow: "#757575",
  text: "#30363b",
  borderColor: "#d0d7de",
  borderColorDark: "#333942",
  placeholder: "#a1a1a1",
  danger: "rgb(208, 2, 27)",
  title: "rgb(102, 102, 102)",
  separator: "rgb(194, 194, 195)",
  highlight: "rgb(199, 198, 203)",
  blackOverlay: "rgba(0,0,0,0.6)",
  iconWhite: "#fff",
  iconBlack: "#101214",
  dynamicWhite: "#fff",
  dynamicBlack: "#1c1e21",
  dynamicBackground: "#fff",
  transparent: "transparent",
  calpyse: "#2b7488",
};

export const lotties = {
  loading: Image.resolveAssetSource(loadingLottie as ImageSourcePropType),
  error: Image.resolveAssetSource(error as ImageSourcePropType),
  success: Image.resolveAssetSource(successStateLottie as ImageSourcePropType),
  scan: Image.resolveAssetSource(scanLottie as ImageSourcePropType),
};

export const images = {
  avLogo: Image.resolveAssetSource(avLogo as ImageSourcePropType),
  emptyState: Image.resolveAssetSource(emptyState as ImageSourcePropType),
  bell: Image.resolveAssetSource(bell as ImageSourcePropType),
  Scanner: Image.resolveAssetSource(Scanner as ImageSourcePropType),
  warn: Image.resolveAssetSource(warn as ImageSourcePropType),
  // share: Image.resolveAssetSource(Share as ImageSourcePropType),
};

export const LightTheme: ExtendedTheme = {
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    ...palette,
  },
};

export const DarkTheme: ExtendedTheme = {
  ...DefaultTheme,
  colors: {
    ...LightTheme.colors,
    background: palette.black,
    foreground: palette.white,
    text: palette.white,
    tabBar: palette.black,
    iconWhite: palette.black,
    iconBlack: palette.white,
    dynamicBackground: palette.dynamicBlack,
    shadow: palette.transparent,
    borderColor: palette.borderColorDark,
  },
};
