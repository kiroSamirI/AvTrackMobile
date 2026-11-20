import React, { FC } from "react";
import {
  Control,
  Controller,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";
import { TextInputProps, StyleSheet } from "react-native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import InputField from "@shared-components/InputField";
import fonts from "@fonts";

export interface ControlledFormInputProps extends TextInputProps {
  name: string;
  control: Control<any>;
  numberOfLines?: number;
  styleInput?: object;
  CustomInput?: JSX.Element;
  rules?:
    | Omit<
        RegisterOptions<FieldValues, string>,
        "valueAsNumber" | "valueAsDate" | "setValueAs" | "disabled"
      >
    | undefined;
}

const ControlledFormInput: FC<ControlledFormInputProps> = ({
  control,
  name,
  rules,
  numberOfLines,
  styleInput,
  CustomInput,
  placeholder,
  ...props
}) => {
  return (
    <Controller
      control={control}
      rules={rules}
      render={({
        field: { onBlur, onChange, value },
        fieldState: { error },
      }) => (
        <>
          {CustomInput ? (
            React.cloneElement(CustomInput, {
              control,
              placeholder,
              onChange,
              error,
              value,
              onChangeText: onChange,
            })
          ) : (
            <>
              <InputField
                {...(props as any)}
                value={value}
                maxLength={300}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={placeholder}
                style={{
                  borderColor: error ? "red" : "#C7C7C7",
                  borderBottomColor: error ? "red" : "#C7C7C7",
                  ...styleInput,
                }}
              />
            </>
          )}
          {error && (
            <Text
              fontFamily={fonts.poppins.medium}
              h6
              style={styles.inlineStyle1}
              color={"red"}
            >
              {error?.message}
            </Text>
          )}
        </>
      )}
      name={name}
    />
  );
};


const styles = StyleSheet.create({

  inlineStyle1: { paddingLeft: 10 },
});

export default ControlledFormInput;
