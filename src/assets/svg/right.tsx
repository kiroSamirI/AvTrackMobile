import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import { Path, Svg } from "react-native-svg";

const Right: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color = "white",
  isFilledSvg,
}) => {
  return (
    <Svg width="25" height="25" viewBox="0 0 25 25" fill="none">
      <Path
        d="M20.8418 7.98633L10.8418 17.9863L5.8418 12.9863"
        stroke="#34C402"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </Svg>
  );
};

export default Right;
