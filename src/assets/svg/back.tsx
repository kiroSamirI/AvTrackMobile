import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import { ClipPath, Defs, G, Path, Rect, Svg } from "react-native-svg";


const Back: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color = "white",
  isFilledSvg,
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 16 17" fill="none">
      <G id="arrow_back_ios" clip-path="url(#clip0_547_10467)">
        <Path
          id="Vector"
          d="M11.0796 2.10047C10.7529 1.7738 10.2262 1.7738 9.89955 2.10047L4.35955 7.64047C4.09955 7.90047 4.09955 8.32047 4.35955 8.58047L9.89955 14.1205C10.2262 14.4471 10.7529 14.4471 11.0796 14.1205C11.4062 13.7938 11.4062 13.2671 11.0796 12.9405L6.25288 8.10713L11.0862 3.2738C11.4062 2.9538 11.4062 2.42047 11.0796 2.10047Z"
          fill="#4B4B4B"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_547_10467">
          <Rect
            width="16"
            height="16"
            fill="white"
            transform="translate(0 0.107422)"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Back;
