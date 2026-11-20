//import liraries
import React, { FC } from "react";
import { TextStyle, View } from "react-native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import ControlledFormInput, {
  ControlledFormInputProps,
} from "@shared-components/ControlledFormInput/ControlledFormInput";
import { useTheme } from "@react-navigation/native";
import fonts from "@fonts";

interface FormInputProps extends ControlledFormInputProps {
  title?: string;
  titleStyle?: TextStyle;
  placeholder?: string;
  containerStyle?: object;
}

const FormInput: FC<FormInputProps> = ({
  title,
  titleStyle,
  name,
  placeholder,
  control,
  containerStyle,
  numberOfLines,
  ...props
}) => {
  const theme = useTheme();

  const { colors } = theme;

  return (
    <View style={{ width: "100%", paddingHorizontal: 10, ...containerStyle }}>
      <Text
        style={{ marginBottom: 7, fontSize: 16, ...titleStyle }}
        text={title}
        color="#040404"
        fontFamily={fonts.poppins.medium}
      />
      <ControlledFormInput
        name={name}
        control={control}
        placeholderTextColor={colors.borderColor}
        placeholder={placeholder}
        numberOfLines={numberOfLines}
        {...props}
      />
    </View>
  );
};

//make this component available to the app
export default FormInput;
