import React from "react";
import { StyleSheet } from "react-native";
import { Button as CustomButton } from "react-native-paper";
import { IconSource } from "react-native-paper/lib/typescript/components/Icon";

export default function Button({
  disabled,
  icon,
  textColor,
  children,
  labelStyle,
  customStyle,
  onPress,
  width,
  ...props
}: {
  labelStyle?: object;
  customStyle?: object;
  onPress?: () => void;
  style?: object;
  disabled?: boolean;
  icon?: IconSource;
  width?: string;
  textColor?: string;
  children?: React.ReactNode;
  contentStyle?: object;
}) {
  const mergedLabelStyle = {
    color: disabled ? "#ffffff" : textColor || "#ffffff",
    ...(labelStyle || {}),
  };

  const PaperButton = CustomButton as any;

  return (
    <PaperButton
      icon={icon}
      style={{ ...styles.buttonStyle, ...(customStyle || {}) }}
      mode="contained"
      labelStyle={mergedLabelStyle}
      width={width}
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      {children}
    </PaperButton>
  );
}

const styles = StyleSheet.create({
  buttonStyle: {
    width: 250,
    backgroundColor: "#002788",
    borderRadius: 5,
    height: 40,
  },
});
