import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import SplashScreen from "react-native-splash-screen";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "shared/Hooks/useAuth";
import AuthProvider from "utils/context/authContext/AuthContext";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";
import { RootState } from "utils/store";
import { getAllUserInfo } from "utils/store/actions/userInfo";
import fonts from "@fonts";
import IconButton from "@screens/IconButton";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import LottieView from "lottie-react-native";
import Navigation from "navigation";
import Logger from "utils/Logger";

const LanguageDirectionWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return <View style={styles.languageDirectionWrapper}>{children}</View>;
};

export default function App() {
  const [splashVisible, setSplashVisible] = useState(true);
  const auth = useAuth();
  const dispatch = useDispatch();
  const { belt } = useSelector((state: RootState) => state.belt);
  const isReady = useLanguageStore((s) => s.isReady);
  const loadLanguage = useLanguageStore((s) => s.loadLanguage);
  Logger.debug("splash", "Splash state", belt, auth);

  useEffect(() => {
    SplashScreen.hide();
    loadLanguage();
    setTimeout(() => {
      setSplashVisible(false);
    }, 1000);
    (dispatch as any)(getAllUserInfo());
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <LottieView
          source={require("../../assets/lottie/loading.json")}
          autoPlay
          loop
          progress={1}
          cacheComposition={false}
          style={styles.loadingAnimation}
        />
      </View>
    );
  }

  return (
    <>
      <AuthProvider>
        <LanguageDirectionWrapper>
          {splashVisible ? (
            <View style={styles.splashContainer}>
              <IconButton
                name="logo"
                width={300}
                height={70}
                customStyle={styles.logoButton}
              />
              <TextWrapper
                fontFamily={fonts.poppins.black}
                style={styles.taglineText}
              >
                Streamlining, Empowering, Elevating.
              </TextWrapper>
              <LottieView
                source={require("../../assets/lottie/loading.json")}
                autoPlay
                loop
                progress={1}
                cacheComposition={false}
                style={styles.splashLoadingAnimation}
                onAnimationFinish={() => {
                  <Navigation />;
                }}
              />
            </View>
          ) : (
            <View style={styles.navigationContainer}>
              <Navigation />
            </View>
          )}
        </LanguageDirectionWrapper>
      </AuthProvider>
    </>
  );
}

const styles = StyleSheet.create({
  languageDirectionWrapper: {
    flex: 1,
  },
  loadingContainer: {
    backgroundColor: "#EEF3FF",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingAnimation: {
    width: 31,
    height: 31,
  },
  splashContainer: {
    backgroundColor: "#EEF3FF",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
  },
  logoButton: {
    margin: 0,
    marginHorizontal: 10,
    marginBottom: 10,
  },
  taglineText: {
    marginTop: -120,
    marginBottom: 300,
    fontWeight: "bold",
    fontSize: 10,
  },
  splashLoadingAnimation: {
    marginLeft: 10,
    width: 31,
    height: 31,
  },
  navigationContainer: {
    flex: 1,
  },
});
