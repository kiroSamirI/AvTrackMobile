import { IInputFieldProps } from "@shared-components/InputField/types";

export interface IPasswordInputProps extends IInputFieldProps {
  showPassword?: boolean;
  setShowPassword?: (value: boolean) => void;
}
