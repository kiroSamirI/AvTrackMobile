import { images } from "@theme/themes";
import React, { FC } from "react";
import { Image, ImageStyle } from "react-native";

interface AVLogoProps {
  style?: ImageStyle;
}

const AVLogo: FC<AVLogoProps> = ({ style }) => {
  return <Image style={style} source={images.avLogo} />;
};

export default AVLogo;
