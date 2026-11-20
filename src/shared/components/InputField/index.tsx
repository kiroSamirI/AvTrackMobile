import fonts from "@fonts";
import React, { useState } from "react";
import {
  Keyboard,
  StyleSheet,
  View,
  TouchableWithoutFeedback,
} from "react-native";
import {
  TextInput as DefaultTextInput,
  TextInputProps,
} from "react-native-paper";
import { IInputFieldProps } from "./types";
import { responsiveStyles } from "utils/responsiveness/responsive";

const InputField = React.forwardRef<IInputFieldProps, TextInputProps>(
  ({ value, style, placeholder, onChangeText, ...props }, ref) => {
    const [isFocused, setFocus] = useState(false);

    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.inlineStyle1}>
          <DefaultTextInput
            onChangeText={onChangeText}
            ref={ref as any}
            maxLength={300}
            value={value}
            style={[styles.textInput, style]}
            placeholderTextColor={"#C7C7C7"}
            caretHidden={false}
            cursorColor="red"
            placeholder={placeholder}
            underlineColor={"transparent"}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            activeUnderlineColor={"transparent"}
            {...props}
          />
        </View>
      </TouchableWithoutFeedback>
    );
  },
);

InputField.displayName = "InputField";

const styles = StyleSheet.create({
  textInput: {
    height: responsiveStyles.height(3),
    padding: 10,
    fontSize: responsiveStyles.fontSize(16),
    backgroundColor: "#fff",
    borderTopEndRadius: 8,
    borderTopStartRadius: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderBottomColor: "#C7C7C7",
    borderColor: "#C7C7C7",
    width: "100%",
    fontFamily: fonts.poppins.regular,
  },

  inlineStyle1: { width: "100%" },
});
export default InputField;
