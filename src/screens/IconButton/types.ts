import { IIconProps } from "assets/svg/types/IconTypes";
import { GestureResponderEvent } from "react-native";

export interface IIconButtonProps extends IIconProps {
  onPress?: ((e: GestureResponderEvent) => void) | undefined;
  name: iconsType;
  disabled?: boolean;
  customStyle?: object;
}

export type iconsType =
  | "logo"
  | "eyeOffPassword"
  | "eyePassword"
  | "scan"
  | "send"
  | "back"
  | "right"
  | "barCode"
  | "share"
  | "clock"
  | "timeline"
  | "bell";
