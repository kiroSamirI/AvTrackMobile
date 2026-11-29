import { useNavigation, useRoute, useTheme } from "@react-navigation/native";
import React, { FC, ReactNode, useMemo } from "react";
import createStyles from "./Screen.styles";
import {
  Platform,
  Text as Label,
  View,
  TouchableOpacity,
  ViewStyle,
  StyleSheet,
} from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import Text from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import LinearGradient from "react-native-linear-gradient";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";
import Logger from "utils/Logger";
import { useSelector } from "react-redux";
import { RootState } from "utils/store";
import { SCREENS } from "@shared-constants";
import { localStrings } from "shared/localization";

interface HeaderControlsProps {
  title?: string;
  titleProps?: object;
  withClose?: boolean;
  withBack?: boolean;
  withHelp?: boolean;
  whiteBackground?: boolean;
  backButtonColor?: string;
  headerRightSideComponent?: ReactNode;
  headerLeftSideComponent?: ReactNode;
  onClose?: () => void;
  backButtonTitle?: string;
  onBack?: () => void;
  onHelp?: () => void;
  height?: number;
  withGradientBackground?: boolean;
}

interface HeaderProps extends HeaderControlsProps {
  withGradientBackground?: boolean;
}

interface ScreenProps extends HeaderProps {
  children: React.ReactNode;
  contentContainerStyle?: ViewStyle;
  withGradient?: boolean;
}

const headerSideStyle = { flexDirection: "row" as const, alignItems: "center" as const };

const ChangeStoreButton = ({ color }: { color: string }) => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const roles = useSelector(
    (state: RootState) => state.userInfo.userInfo?.role,
  );
  const isStore = !!roles?.some((role) => role.name?.toLowerCase() === "store");
  const isScanningStore =
    route.name === SCREENS.SCANNING && route.params?.type === "scanBelt";
  if (!isStore || isScanningStore) {
    return null;
  }
  return (
    <TouchableOpacity
      style={styles.changeStoreButton}
      onPress={() =>
        navigation.navigate(SCREENS.SCANNING, {
          type: "scanBelt",
          withBack: true,
          title: localStrings.changeStore,
        })
      }
    >
      <Icon name="swap" type={IconType.AntDesign} size={18} color={color} />
      <Label style={[styles.changeStoreText, { color }]}>
        {localStrings.changeStore || "تغيير المخزن"}
      </Label>
    </TouchableOpacity>
  );
};

const HeaderControls: FC<HeaderControlsProps> = ({
  title,
  titleProps,
  withBack,
  onBack,
  onClose,
  whiteBackground,
  withClose,
  backButtonTitle,
  headerRightSideComponent,
  headerLeftSideComponent,
  withGradientBackground,
}) => {
  const isRTL = useLanguageStore((s) => s.isRTL);
  const backIconName = isRTL ? "arrowright" : "arrowleft";
  const theme = useTheme();
  const { colors } = theme;
  const styles = useMemo(() => createStyles(theme), [theme]);
  Logger.debug("Screen", "Navigation config", { withBack });
  return (
    <View style={styles.controlsContainer}>
      {
        /* back button */
        <View>
          {withBack ? (
            <TouchableOpacity
              style={styles.row}
              onPress={onBack}
            >
              <Icon
                color={whiteBackground ? colors.text : "white"}
                type={IconType.AntDesign}
                size={responsiveStyles.scaleSize(24)}
                name={backIconName}
              />
              <Text
                fontFamily={fonts.poppins.bold}
                color={whiteBackground ? "black" : "#FFFFFF"}
                style={{
                  fontSize: responsiveStyles.fontSize(14),
                  marginHorizontal: 8,
                  marginTop: 2,
                }}
              >
                {backButtonTitle}
              </Text>
            </TouchableOpacity>
          ) : null}
          {headerLeftSideComponent ? headerLeftSideComponent : null}
        </View>
      }
      {
        /* title */
        <View>
          {title ? (
            <Text
              fontFamily={fonts.poppins.bold}
              color={whiteBackground ? "black" : "#FFFFFF"}
              style={{ fontSize: responsiveStyles.fontSize(14) }}
              {...titleProps}
            >
              {title}
            </Text>
          ) : null}
        </View>
      }
      <View style={headerSideStyle}>
        {
          /* close button */
          withClose ? (
            <TouchableOpacity onPress={onClose}>
              <Icon type={IconType.AntDesign} name={"close"} />
            </TouchableOpacity>
          ) : null
        }
        <ChangeStoreButton
          color={
            whiteBackground || !withGradientBackground ? "#002788" : "#FFFFFF"
          }
        />
        {headerRightSideComponent ? headerRightSideComponent : null}
      </View>
    </View>
  );
};

const Header: FC<HeaderProps> = (props) => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.whiteControlsContainer}>
      <HeaderControls {...props} whiteBackground={props.whiteBackground} />
    </View>
  );
};

const Screen: FC<ScreenProps> = (props) => {
  return props.withGradient ? (
    <>
      <LinearGradient
        colors={["#131313", "#494949"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      >
        <Header {...props} withGradientBackground />
        {props.children}
      </LinearGradient>
    </>
  ) : (
    <>
      <View style={[styles.container, { ...props.contentContainerStyle }]}>
        <Header {...props} />
        {props.children}
      </View>
    </>
  );
};

// define your styles
const styles = StyleSheet.create({
  // container: {
  //   flex: 1,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   backgroundColor: "#2c3e50",
  // },
  gradient: {
    height: "100%",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: { height: "100%", flex: 1, backgroundColor: "white" },
  changeStoreButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginHorizontal: 8,
  },
  changeStoreText: {
    fontSize: 14,
    fontFamily: Platform.OS === "android" ? "sans-serif" : undefined,
  },
});
export default Screen;
