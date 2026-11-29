import React, { useState } from "react";
import {
  I18nManager,
  Platform,
  StyleSheet,
  TextInput,
  TextStyle,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import Button from "@shared-components/Button";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { SCREENS } from "@shared-constants";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";

const ARABIC_CHAR =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

const inputDirection = (value: string): "rtl" | "ltr" => {
  const firstLetter = value.match(
    /[A-Za-z\u00C0-\u024F\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/,
  )?.[0];
  if (!firstLetter) {
    return I18nManager.isRTL ? "rtl" : "ltr";
  }
  return ARABIC_CHAR.test(firstLetter) ? "rtl" : "ltr";
};

const inputWritingStyle = (value: string): TextStyle => {
  const direction = inputDirection(value);
  return {
    textAlign: direction === "rtl" ? "right" : "left",
    writingDirection: direction,
  };
};

const StoreDeliver = () => {
  const navigation = useNavigation<any>();
  const [passengerName, setPassengerName] = useState("");
  const [organization, setOrganization] = useState("");

  const startSession = () => {
    if (!passengerName.trim() || !organization.trim()) {
      Toast.show({
        type: "error",
        text1: localStrings.empty,
      });
      return;
    }
    navigation.navigate(SCREENS.SCANNING, {
      type: "deliverStore",
      withBack: true,
      title: `${localStrings.scanbarcode} — ${passengerName.trim()}`,
      passengerName: passengerName.trim(),
      organization: organization.trim(),
    });
  };

  return (
    <Screen
      withBack
      whiteBackground
      title={localStrings.deliverBags}
      backButtonTitle={localStrings.back}
      onBack={() => navigation.goBack()}
    >
      <View style={styles.form}>
        <TextWrapper color="#7D7D7D" style={styles.hint}>
          {localStrings.deliverBagsHint}
        </TextWrapper>
        <TextInput
          value={passengerName}
          onChangeText={setPassengerName}
          placeholder={localStrings.passengerName?.placeholder}
          placeholderTextColor="#9A9A9A"
          keyboardType="default"
          autoCapitalize="words"
          autoCorrect
          style={[styles.input, inputWritingStyle(passengerName)]}
        />
        <TextInput
          value={organization}
          onChangeText={setOrganization}
          placeholder={localStrings.organization}
          placeholderTextColor="#9A9A9A"
          keyboardType="default"
          autoCapitalize="words"
          autoCorrect
          style={[styles.input, inputWritingStyle(organization)]}
        />
        <Button onPress={startSession}>
          <TextWrapper color="white" fontFamily={fonts.poppins.semiBold}>
            {localStrings.startScanning}
          </TextWrapper>
        </Button>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  form: { padding: 16, gap: 12 },
  hint: { marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    color: "#040404",
    backgroundColor: "white",
    fontFamily: Platform.OS === "android" ? "sans-serif" : undefined,
  },
});

export default StoreDeliver;
