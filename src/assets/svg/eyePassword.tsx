import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import Svg, { ClipPath, G, Path, Rect } from "react-native-svg";

const EyeOffPassword: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color,
  isFilledSvg,
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <G clip-path="url(#clip0_451_193)">
        <Path
          d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z"
          stroke="#040404"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M2 12C3.60014 7.90264 7.33603 5 12 5C16.664 5 20.3999 7.90264 22 12C20.3999 16.0974 16.664 19 12 19C7.33603 19 3.60014 16.0974 2 12Z"
          stroke="#040404"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>

      <ClipPath id="clip0_451_193">
        <Rect width="24" height="24" fill="white" />
      </ClipPath>
    </Svg>
  );
};

export default EyeOffPassword;
