import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import { Circle, ClipPath, Defs, G, Path, Rect, Svg } from "react-native-svg";

const Clock: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color = "white",
  isFilledSvg,
}) => {
  return (
    <Svg width="25" height="24" viewBox="0 0 25 24" fill="none">
      <G clip-path="url(#clip0_974_7664)">
        <Circle
          cx="12.7197"
          cy="12"
          r="9"
          stroke="#7D7D7D"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M11.7197 8V13H16.7197"
          stroke="#7D7D7D"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_974_7664">
          <Rect
            width="24"
            height="24"
            fill="white"
            transform="translate(0.719727)"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Clock;
