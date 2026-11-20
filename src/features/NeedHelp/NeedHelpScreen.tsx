import React, { useCallback, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import { useForm } from "react-hook-form";
import FormInput from "@shared-components/FormInput";

import IconButton from "@screens/IconButton";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import Button from "@shared-components/Button";
import { Keyboard, View, StyleSheet } from "react-native";
import fonts from "@fonts";
import { useApiState } from "shared/Hooks/useApiState";
import { NeedHelpBody, NeedHelpService } from "@services/Apis/needHelp";

import { TextInput as DefaultTextInput } from "react-native-paper";
import { SCREENS } from "@shared-constants";
import Screen from "shared/screen/Screen";
import { KeyboardAvoidingScrollView } from "react-native-keyboard-avoiding-scroll-view";
import { localStrings } from "shared/localization";

interface NeedHelpScreenProps {}

const NeedHelpScreen: React.FC<NeedHelpScreenProps> = () => {
  //   const theme = useTheme();
  //   const { colors } = theme;
  //   const styles = useMemo(() => createStyles(theme), [theme]);
  const navigate = useNavigation<any>();
  const { control, handleSubmit, reset } = useForm<{
    Username: string;
    Email: string;
    details: string;
  }>();
  const textRef = useRef<any>(null);
  const onNeedHelpHandler = useCallback(async (args?: NeedHelpBody) => {
    return undefined as any;
  }, []);
  const {
    lazyApiCall: _onNeedHelpHandler,
    state: { data, isLoading, error },
  } = useApiState<NeedHelpBody>({
    apiCall: onNeedHelpHandler as any,
    isLazy: true,
  });

  const renderSubmitButton = () => {
    const onSubmit = async (data: {
      Username: string;
      Email: string;
      details: string;
    }) => {
      try {
        await NeedHelpService.getAllNeedHelp({
          Username: data?.Email,
          details: data?.details,
        });
        navigate.navigate(SCREENS.NeedHelpSuccess, { success: true });
      } catch (err) {
        navigate.navigate(SCREENS.NeedHelpSuccess, { success: false });
      } finally {
        reset({
          details: "",
          Username: "",
          Email: "",
        });
      }
    };
    return (
      <View
        style={styles.inlineStyle1}
      >
        <Button
          customStyle={{
            backgroundColor: "#002788",
            marginVertical: 10,
            width: "100%",
          }}
          contentStyle={{
            flexDirection: "row-reverse",
            alignItems: "center",
            justifyContent: "center",
          }}
          disabled={false}
          onPress={handleSubmit(onSubmit as any)}
          icon={() => (
            <IconButton
              name={"send"}
              customStyle={{ marginVertical: 1, marginLeft: -10 }}
            />
          )}
        >
          <TextWrapper
            color="white"
            text={localStrings.send}
            style={{}}
            h4
            fontFamily={fonts.poppins.medium}
          />
        </Button>
      </View>
    );
  };
  return (
    <Screen
      title={localStrings.needhelp}
      contentContainerStyle={{ backgroundColor: "#EEF3FF" }}
      whiteBackground
      withBack={true}
      onBack={() => {
        navigate.goBack();
      }}
    >
      <KeyboardAvoidingScrollView keyboardShouldPersistTaps={"handled"}>
        <FormInput
          containerStyle={{ marginTop: 20 }}
          control={control}
          title={localStrings.Email}
          name={"Email"}
          placeholder={localStrings.userAdmin}
          returnKeyType="next"
          onSubmitEditing={() => textRef?.current?.focus()}
          rules={{
            required: {
              value: true,
              message: localStrings.emptyemail || "",
            },
            pattern: {
              value: /^\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b$/,
              message: "incorrect email pattern",
            },
          }}
        />
        <FormInput
          containerStyle={{ marginTop: 20 }}
          control={control}
          maxLength={300}
          title={localStrings.Details}
          name={"details"}
          placeholder={localStrings.moredetails}
          numberOfLines={5}
          returnKeyType="next"
          onSubmitEditing={Keyboard.dismiss}
          multiline
          styleInput={{
            minHeight: 100, // Minimum height of the text area
          }}
          rules={{
            required: {
              value: true,
              message: localStrings.emptyDetails || "",
            },
          }}
          CustomInput={
            <DefaultTextInput
              multiline={true}
              ref={textRef}
              numberOfLines={4} // Adjust this value as needed
              maxLength={300}
              returnKeyLabel="done"
              blurOnSubmit
              inputMode="search"
              style={styles.inlineStyle2}
              cursorColor={"grey"}
              placeholderTextColor={"#C7C7C7"}
              returnKeyType="next"
              onSubmitEditing={Keyboard.dismiss}
            />
          }
        />
        {renderSubmitButton()}
      </KeyboardAvoidingScrollView>
    </Screen>
  );
};


const styles = StyleSheet.create({

  inlineStyle1: { width: "100%", paddingHorizontal: 10, marginVertical: 40 },
  inlineStyle2: { fontSize: 16,
                backgroundColor: "#fff",
                borderTopEndRadius: 8,
                borderTopStartRadius: 8,
                borderRadius: 8,
                borderWidth: 1,
                borderBottomColor: "#C7C7C7",
                borderColor: "#C7C7C7",
                width: "100%",
                fontFamily: fonts.poppins.regular, },
});

export default NeedHelpScreen;
