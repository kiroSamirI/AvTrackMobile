import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import Svg, { G, Path } from "react-native-svg";


const Send: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color = "white",
  isFilledSvg,
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 25 25" fill="none">
      <G id="Icon Frame">
        <Path
          id="Vector 135"
          d="M5.5 12.1074L4.89589 6.67042C4.72297 5.11412 6.32469 3.97175 7.73983 4.64208L19.6842 10.2999C21.2093 11.0224 21.2093 13.1925 19.6842 13.9149L7.73983 19.5728C6.32469 20.2431 4.72297 19.1007 4.89589 17.5444L5.5 12.1074ZM5.5 12.1074H12.5"
          stroke="#F9F9F9"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
};

export default Send;
