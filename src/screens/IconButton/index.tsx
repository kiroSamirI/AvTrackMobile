import { IIconProps } from "assets/svg/types/IconTypes";
import { iconsType, IIconButtonProps } from "./types";
import * as React from "react";

import { IconButton as CustomIconButton } from "react-native-paper";
import Bell from "assets/svg/bell";
import Clock from "assets/svg/clock";
import Timeline from "assets/svg/timeline";

const Logo = React.lazy(() => import("../../assets/svg/logo"));
const EyeOffPassword = React.lazy(
  () => import("../../assets/svg/eyeOffPassword"),
);
const EyePassword = React.lazy(() => import("../../assets/svg/eyePassword"));
const Scan = React.lazy(() => import("../../assets/svg/scan"));
const Send = React.lazy(() => import("../../assets/svg/send"));
const Back = React.lazy(() => import("../../assets/svg/back"));
const BarCode = React.lazy(() => import("../../assets/svg/barCode"));
const Right = React.lazy(() => import("../../assets/svg/right"));
const iconMap: Record<iconsType, React.FC<IIconProps>> = {
  logo: Logo,
  eyeOffPassword: EyeOffPassword,
  eyePassword: EyePassword,
  scan: Scan,
  send: Send,
  back: Back,
  bell: Bell,
  barCode: BarCode,
  clock: Clock,
  timeline: Timeline,
  share: Clock,
  right: Right,
};
const IconButton: React.FC<IIconButtonProps> = ({
  name,
  width,
  height,
  color,
  disabled,
  onPress,
  isFilledSvg,
  customStyle = {},
}) => {
  const getIcon = (
    icon: iconsType,
  ): React.ReactElement<IIconProps> | undefined => {
    // let IconElement: React.FC<IIconProps>;

    const IconElement = iconMap[icon];

    return (
      <React.Suspense fallback={null}>
        <IconElement
          color={color}
          height={height}
          width={width}
          isFilledSvg={isFilledSvg}
        />
      </React.Suspense>
    );
  };

  return (
    <CustomIconButton
      style={{
        ...customStyle,
      }}
      // animated
      rippleColor={color}
      size={width}
      disabled={disabled}
      onPress={onPress}
      icon={() => getIcon(name)}
    />
  );
};
export default IconButton;
