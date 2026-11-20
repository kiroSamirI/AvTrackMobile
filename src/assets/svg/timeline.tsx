import * as React from "react";
import { IIconProps } from "./types/IconTypes";
import { ClipPath, Defs, G, Path, Rect, Svg } from "react-native-svg";

const Timeline: React.FC<IIconProps> = ({
  width = 24,
  height = 24,
  color = "white",
  isFilledSvg,
}) => {
  return (
    <Svg width="47" height="47" viewBox="0 0 47 47" fill="none">
      <Rect
        x="0.224609"
        y="0.671875"
        width="46"
        height="46"
        rx="23"
        fill="#DAF8D0"
      />
      <G clip-path="url(#clip0_547_9934)">
        <Path
          d="M31.2246 18.6719L21.2246 28.6719L16.2246 23.6719"
          stroke="#34C402"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_547_9934">
          <Rect
            width="24"
            height="24"
            fill="white"
            transform="translate(11.2246 11.6719)"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Timeline;
