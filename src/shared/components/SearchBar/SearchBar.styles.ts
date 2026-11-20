import { ViewStyle, StyleSheet, TextStyle } from "react-native";
import { ExtendedTheme } from "@react-navigation/native";

interface Style {
  inputField: TextStyle;
  inputContainer: ViewStyle;
  inlineStyle1: ViewStyle;
  inlineStyle2: ViewStyle;
  inlineStyle3: ViewStyle;
  inlineStyle4: ViewStyle;
}

export default (theme: ExtendedTheme) => {
  const { colors } = theme;
  return StyleSheet.create<Style>({
    inputContainer: {
      height: 40,
      borderColor: colors.mediumGray,
      borderRadius: 8,
      borderWidth: 1,
      flexDirection: "row",
      alignItems: "center",
      color: "blue",
      paddingHorizontal: 10,
    },
    inputField: {
      color: "#000000",
      flex: 14,
      marginHorizontal: 5,
    },
    inlineStyle1: { flex: 1 },
    inlineStyle2: { flex: 1 },
    inlineStyle3: { flex: 1 },
    inlineStyle4: { flex: 1 },
  });
};
