//import liraries
import fonts from "@fonts";
import { useNavigation, useRoute } from "@react-navigation/native";

import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import LottieView from "lottie-react-native";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
const successState = () => (
  <>
    <LottieView
      source={require("../../../assets/lottie/success-lottie.json")}
      autoPlay
      loop
      progress={1}
      cacheComposition={false}
      style={styles.lottie}
    />
    <TextWrapper
      fontFamily={fonts.poppins.bold}
      h1
      style={styles.text}
      color={"#4B4B4B"}
    >
      Your Request Sent
    </TextWrapper>
    <TextWrapper
      fontFamily={fonts.poppins.regular}
      h4
      style={styles.text}
      color={"#4B4B4B"}
    >
      {`You will be redirected to the login page
                   in a few moments`}
    </TextWrapper>
  </>
);
const errorState = () => (
  <>
    <LottieView
      source={require("../../../assets/lottie/error.json")}
      autoPlay
      loop
      progress={1}
      cacheComposition={false}
      style={styles.lottie}
    />
    <TextWrapper
      fontFamily={fonts.poppins.bold}
      h1
      style={styles.text}
      color={"#4B4B4B"}
    >
      {localStrings.somethingWentWrong}
    </TextWrapper>
  </>
);
// create a component
const NeedHelpSuccess = () => {
  const route = useRoute<any>();
  const { success } = route.params;
  const navigation = useNavigation();

  useEffect(() => {
    const redirectionTimeout = setTimeout(() => {
      navigation.goBack();
    }, 2000);

    return () => {
      clearTimeout(redirectionTimeout);
    };
  }, [success]);

  return <Screen>{success ? successState() : errorState()}</Screen>;
};

// define your styles
const styles = StyleSheet.create({
  text: {
    paddingLeft: 10,
    alignSelf: "center",
  },
  lottie: {
    width: 400,
    height: 400,
    alignSelf: "center",
    marginBottom: -100,
  },
});

//make this component available to the app
export default NeedHelpSuccess;
