import * as React from "react";

import { StyleSheet } from "react-native";
import { memo, useEffect, useState } from "react";
import InputField from "@shared-components/InputField";
import { IPasswordInputProps } from "./types";
import { TextInput } from "react-native-paper";
import IconButton from "@screens/IconButton";
import fonts from "@fonts";

const PasswordInput: React.FC<IPasswordInputProps> = ({
  showPassword = false,
  setShowPassword = () => {},
  ...props
}) => {
  // const {colors} = useTheme();
  const [showPasswordValue, setPasswordValue] = useState<boolean>(showPassword);
  const [password, setPassword] = useState("");

  const iconPress = () => {
    setShowPassword(!showPasswordValue);
    setPasswordValue((prevState) => !prevState);
  };
  useEffect(() => {
    if (showPassword !== showPasswordValue) {
      setPasswordValue((prevState) => !prevState);
    }
  }, [showPassword]);
  return (
    <InputField
      secureTextEntry={!showPasswordValue}
      style={styles.passwordInput}
      onChangeText={setPassword}
      value={password}
      right={
        <TextInput.Icon
          style={styles.iconStyle}
          icon={() => (
            <IconButton
              name={showPasswordValue ? "eyePassword" : "eyeOffPassword"}
              width={18}
              height={16}
              onPress={iconPress}
            />
          )}
        />
      }
      {...props}
    />
  );
};

export default memo(PasswordInput);

const styles = StyleSheet.create({
  passwordInput: {
    backgroundColor: "blue",
  },
  iconStyle: {
    marginTop: 26,
    fontFamily: fonts.poppins.regular,
    marginLeft: 25,
  },
});
