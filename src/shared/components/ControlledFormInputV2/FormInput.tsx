import React, { FC } from "react";
import {
  Control,
  Controller,
  FieldValues,
  RegisterOptions,
} from "react-hook-form";
import { useTheme } from "@react-navigation/native";

import { TextInput, TextInputProps } from "react-native";
import Text from "@shared-components/TextWrapper/TextWrapper";

interface FormInputProps extends TextInputProps {
  name: string;
  control: Control<any>;
  rules?:
    | Omit<
        RegisterOptions<FieldValues, string>,
        "valueAsNumber" | "valueAsDate" | "setValueAs" | "disabled"
      >
    | undefined;
}

const FormInput: FC<FormInputProps> = ({
  control,
  name,
  rules,
  style,
  ...props
}) => {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <Controller
      control={control}
      rules={rules}
      render={({
        field: { onBlur, onChange, value },
        fieldState: { error },
      }) => (
        <>
          <TextInput
            {...props}
            onBlur={onBlur}
            onChangeText={(value) => {
              onChange(value.trim());
            }}
            value={value}
            style={{
              color: colors.text,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: error ? colors.heavyRed : colors.borderColor,
              borderRadius: 5,
              ...(typeof style === "object" ? style : {}),
            }}
          />
          {error && <Text color={"red"}>{error?.message}</Text>}
        </>
      )}
      name={name}
    />
  );
};

export default FormInput;
