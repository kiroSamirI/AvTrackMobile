import React from "react";
import RNText, { IRNTextProps } from "@freakycoder/react-native-custom-text";
/**
 * ? Local Imports
 */
import fonts from "@fonts";

interface ITextWrapperProps extends IRNTextProps {
  color?: string;
  fontFamily?: string;
  children?: React.ReactNode;
  text?: string;
}
//TODO need to add modes here primary or ....

const TextWrapper: React.FC<ITextWrapperProps> = ({
  fontFamily = fonts.poppins.regular,
  color = "#000000",
  text,
  children,
  ...rest
}) => {
  return (
    <RNText fontFamily={fontFamily} color={color} {...rest}>
      {children || text}
    </RNText>
  );
};

export default TextWrapper;
