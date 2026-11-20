import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import Svg, { ClipPath, Defs, G, Path, Rect } from "react-native-svg";

const Scan: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color = "white",
  isFilledSvg,
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <G clip-path="url(#clip0_511_8767)">
        <Path
          d="M20 12H4"
          stroke={color}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M16 3.99976H18C19.1046 3.99976 20 4.89519 20 5.99976V7.99976"
          stroke={color}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M8 19.9998L6 19.9998C4.89543 19.9998 4 19.1043 4 17.9998L4 15.9998"
          stroke={color}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M20 15.9998V17.9998C20 19.1043 19.1046 19.9998 18 19.9998H16"
          stroke={color}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M4 7.99976L4 5.99976C4 4.89519 4.89543 3.99976 6 3.99976L8 3.99976"
          stroke={color}
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </G>
      {/* <Defs> */}
      <ClipPath id="clip0_511_8767">
        <Rect width={width} height={height} fill={color} />
      </ClipPath>
      {/* </Defs> */}
    </Svg>
  );
};

export default Scan;
