import fonts from "@fonts";
import { useTheme } from "@react-navigation/native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import React, { FC, ReactNode } from "react";
import { TextStyle, TouchableOpacity, ViewStyle } from "react-native";
import { responsiveStyles } from "utils/responsiveness/responsive";

interface InfoCardProps {
  title?: string;
  value: ReactNode;
  valueStyle?: TextStyle;
  titleStyle?: TextStyle;
  color?: string;
  style?: ViewStyle;
  onPress?: () => void;
}

const InfoCard: FC<InfoCardProps> = ({
  color,
  title,
  value,
  style,
  onPress,
}) => {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress ? onPress : () => null}
      style={[
        {
          // padding: responsiveStyles.width(2),
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.grayBackground,
          borderColor: "#002788",
          borderWidth: 1,
          borderRadius: 6,
        },
        style,
      ]}
    >
      {value}
      <Text
        style={{ fontSize: responsiveStyles.fontSize(13) }}
        fontFamily={fonts.poppins.regular}
        color={color}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export default InfoCard;
