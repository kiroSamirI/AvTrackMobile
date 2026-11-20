import { useTheme } from "@react-navigation/native";
import React, { FC, ReactNode, useMemo } from "react";
import createStyles from "./Screen.styles";
import { View, TouchableOpacity, ViewStyle, StyleSheet } from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import Text from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import LinearGradient from "react-native-linear-gradient";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";
import Logger from "utils/Logger";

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
}

interface HeaderProps extends HeaderControlsProps {
  withGradientBackground?: boolean;
}

interface ScreenProps extends HeaderProps {
  children: React.ReactNode;
  contentContainerStyle?: ViewStyle;
  withGradient?: boolean;
}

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
      <View>
        {
          /* close button */
          withClose ? (
            <TouchableOpacity onPress={onClose}>
              <Icon type={IconType.AntDesign} name={"close"} />
            </TouchableOpacity>
          ) : null
        }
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
        <Header {...props} />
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
});
export default Screen;
