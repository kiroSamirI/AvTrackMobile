import React, { useCallback, useEffect, useState } from "react";
import fonts from "@fonts";
import IconButton from "@screens/IconButton";
import Button from "@shared-components/Button";
import InputField from "@shared-components/InputField";
import PasswordInput from "@shared-components/PasswordInput";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import { useDispatch } from "react-redux";
import { Clipboard, StyleSheet, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import StateModal from "@shared-components/StateModal/StateModal";
import { useApiState } from "shared/Hooks/useApiState";
import { AxiosError } from "axios";
import { localStrings } from "shared/localization";
import { LoginResponse } from "@services/Apis/AuthService/AuthService";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "shared/Hooks/useAuth";
import { SCREENS } from "@shared-constants";
import { getAllUserInfo } from "utils/store/actions/userInfo";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { TouchableOpacity } from "react-native-gesture-handler";
import { KeyboardAvoidingScrollView } from "react-native-keyboard-avoiding-scroll-view";
import { Dropdown } from "react-native-element-dropdown";
import { getUniqueId } from "react-native-device-info";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";
import Logger from "utils/Logger";

const LANGUAGE_OPTIONS = [
  { label: "العربية", value: "ar" },
  { label: "English", value: "en" },
  { label: "Français", value: "fr" },
];

export default function Login() {
  Logger.debug("login", "Login component mounted");
  //TODO: will handle validation for inputs
  const { handleSubmit, control } = useForm<{
    username: string;
    password: string;
  }>();
  const navigation = useNavigation<any>();
  const auth = useAuth();
  Logger.debug("login", "inside login", { auth });
  const [uniqueId, setUniqueId] = useState("");

  const onLoginHandler = useCallback(
    async (args?: { username?: string; password?: string }) => {
      return await auth.operations?.signIn({
        password: args?.password,
        email: args?.username,
        uniqueId: uniqueId,
      });
    },
    [uniqueId],
  );
  // const isDarkMode = scheme === "dark";
  const language = useLanguageStore((s) => s.language);
  const changeLanguage = useLanguageStore((s) => s.changeLanguage);
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [copied, setCopied] = useState(false);

  const handleLanguageChange = async (lang: string) => {
    setSelectedLanguage(lang);
    await changeLanguage(lang);
  };

  const handleCopy = () => {
    Clipboard.setString(uniqueId);
    setCopied(true);

    // Reset the "Copied" state after 2 seconds
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };
  useEffect(() => {
    getUniqueId().then((serialNumber) => {
      Logger.debug("login", "Device unique ID resolved", serialNumber);
      setUniqueId(serialNumber);
    });
  }, []);
  const {
    lazyApiCall: _onLoginHandler,
    state: { data, isLoading, error },
    resetApiCallState,
  } = useApiState<
    LoginResponse | undefined,
    LoginResponse | undefined,
    { username: string; password: string }
  >({
    apiCall: onLoginHandler,
    isLazy: true,
  });

  const rules = {
    passwordInput: {
      required: {
        value: true,
        message: localStrings.emptyPassword!,
      },
    },
    username: {
      required: {
        value: true,
        message: localStrings.emptyUsername!,
      },
      pattern: {
        value: /^\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b$/,
        message: localStrings.invalidUsername!,
      },
    },
  };
  const dispatch = useDispatch<any>();

  const onLogin = async (data: { username: string; password: string }) => {
    await _onLoginHandler(data);
    await dispatch(getAllUserInfo());
  };

  const renderSubmitButton = () => {
    return (
      <View style={styles.submitButtonContainer}>
        <Button
          customStyle={styles.submitButton}
          contentStyle={styles.submitButtonContent}
          labelStyle={styles.submitButtonLabel}
          disabled={false}
          onPress={handleSubmit(onLogin)}
          icon={() => (
            <IconButton name={"scan"} customStyle={styles.submitButtonIcon} />
          )}
        >
          {localStrings.startYourWork}
        </Button>
      </View>
    );
  };
  const getErrorProps = ():
    | Error
    | (Partial<AxiosError> & {
        title?: string;
        subTitle?: string;
        primaryButtonProps?: { title: string; onPress: () => void };
        secondaryButtonProps?: { title: string; onPress: () => void };
        error?: Error | AxiosError | null;
      }) => {
    const message =
      (error as any)?.data?.error ||
      localStrings.internetConnectionErrorMessage;
    return {
      title: "",
      subTitle: message,
      primaryButtonProps: {
        onPress: () => {
          resetApiCallState();
        },
        title: localStrings.errorPrimaryButton!,
      },
      error: error,
      message: error?.message || localStrings.anUnexpectedError,
    };
  };

  return (
    <KeyboardAvoidingScrollView
      keyboardShouldPersistTaps={"handled"}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.logoContainer}>
        <AVLogo />
        <TextWrapper fontFamily={fonts.poppins.bold} style={styles.welcomeText}>
          {localStrings.welcomeBack}
        </TextWrapper>
      </View>
      {/* Username field */}
      <Controller
        rules={rules.username}
        control={control}
        name="username"
        render={({ field: { value, onChange, onBlur }, fieldState }) => {
          return (
            <View style={styles.formFieldContainer}>
              <TextWrapper color="#040404" style={styles.usernameLabel}>
                {localStrings.username}
              </TextWrapper>

              <InputField
                placeholder={localStrings.userAdmin}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                style={[
                  styles.textInput,
                  {
                    borderColor: fieldState?.error ? "red" : "#C7C7C7",
                    borderBottomColor: fieldState?.error ? "red" : "#C7C7C7",
                  },
                ]}
              />
              {fieldState?.error && (
                <TextWrapper
                  fontFamily={fonts.poppins.medium}
                  h6
                  style={styles.errorText}
                  color={"red"}
                >
                  {fieldState?.error?.message}
                </TextWrapper>
              )}
            </View>
          );
        }}
      />
      <View style={styles.formSpacer} />
      {/* Password field */}
      <Controller
        rules={rules.passwordInput}
        control={control}
        name="password"
        render={({ field: { value, onChange, onBlur }, fieldState }) => {
          return (
            <View style={styles.formFieldContainer}>
              <TextWrapper>{localStrings.password}</TextWrapper>
              <PasswordInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                style={[
                  styles.textInput,
                  {
                    borderColor: fieldState?.error ? "red" : "#C7C7C7",
                    borderBottomColor: fieldState?.error ? "red" : "#C7C7C7",
                  },
                ]}
              />
              {fieldState?.error && (
                <TextWrapper
                  fontFamily={fonts.poppins.medium}
                  h6
                  style={styles.errorText}
                  color={"red"}
                >
                  {fieldState?.error?.message}
                </TextWrapper>
              )}
            </View>
          );
        }}
      />

      {renderSubmitButton()}
      <View style={styles.container}>
        <View style={styles.languageContainer}>
          <Icon
            name="language"
            type={IconType.Entypo}
            size={responsiveStyles.scaleSize(20)}
            color="#002788"
            style={styles.languageIcon}
          />
          <Dropdown
            data={LANGUAGE_OPTIONS}
            valueField="value"
            labelField="label"
            value={selectedLanguage}
            onChange={(item) => handleLanguageChange(item.value)}
            style={styles.languageDropdown}
            selectedTextStyle={styles.languageDropdownText}
            itemTextStyle={styles.languageDropdownItemText}
            placeholderStyle={styles.languageDropdownText}
            iconStyle={styles.languageDropdownIcon}
            renderItem={(item, selected) => (
              <View style={styles.languageDropdownItem}>
                <TextWrapper
                  fontFamily={
                    selected ? fonts.poppins.semiBold : fonts.poppins.regular
                  }
                  color={selected ? "#002788" : "#040404"}
                  style={styles.languageDropdownItemLabel}
                >
                  {item.label}
                </TextWrapper>
                {selected && (
                  <Icon
                    type={IconType.Ionicons}
                    name="checkmark"
                    size={18}
                    color="#002788"
                  />
                )}
              </View>
            )}
          />
        </View>
      </View>

      <TouchableOpacity
        onPress={() => {
          navigation.navigate(SCREENS.NEEDHELP as never);
        }}
      >
        <TextWrapper
          fontFamily={fonts.poppins.medium}
          style={styles.needHelpText}
        >
          {localStrings.needHelp}
        </TextWrapper>
      </TouchableOpacity>

      <StateModal
        onSuccess={() => {
          Logger.debug("login", "success and navigating");
        }}
        data={data}
        isLoading={isLoading}
        error={getErrorProps()}
      />
    </KeyboardAvoidingScrollView>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    backgroundColor: "#EEF3FF",
    flex: 1,
    alignItems: "center",
    justifyContent: "space-evenly",
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: responsiveStyles.height(35),
  },
  welcomeText: {
    marginTop: responsiveStyles.height(2),
    fontSize: responsiveStyles.fontSize(16),
  },
  formFieldContainer: {
    width: "100%",
    paddingHorizontal: 10,
  },
  usernameLabel: {},
  textInput: {},
  errorText: {
    paddingLeft: 10,
  },
  formSpacer: {
    height: responsiveStyles.height(5),
  },
  submitButtonContainer: {
    width: "100%",
    paddingHorizontal: 10,
    marginTop: responsiveStyles.height(5),
    marginBottom: responsiveStyles.height(2),
  },
  submitButton: {
    backgroundColor: "#002788",
    marginVertical: 10,
    width: "100%",
  },
  submitButtonContent: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 55,
  },
  submitButtonLabel: {
    fontFamily: fonts.poppins.regular,
    textAlign: "center",
    color: "white",
  },
  submitButtonIcon: {
    marginVertical: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  languageContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  languageDropdown: {
    width: 160,
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    backgroundColor: "#fff",
  },
  languageDropdownText: {
    fontSize: responsiveStyles.fontSize(13),
    color: "#040404",
    fontFamily: fonts.poppins.medium,
    textAlign: "left",
  },
  languageDropdownIcon: {
    tintColor: "#002788",
  },
  languageDropdownItemText: {
    fontSize: responsiveStyles.fontSize(13),
    color: "#040404",
    fontFamily: fonts.poppins.regular,
  },
  languageIcon: {
    marginRight: 8,
  },
  languageDropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  languageDropdownItemLabel: {
    fontSize: responsiveStyles.fontSize(13),
  },
  needHelpText: {
    fontSize: responsiveStyles.fontSize(12),
  },
});
