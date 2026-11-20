// import React, { useMemo } from "react";
import React from "react";
// import { useTheme } from "@react-navigation/native";
/**
 * ? Local Imports
 */
// import createStyles from "./ScanScreen.style";
import { Image, StyleSheet, View } from "react-native";
import { images } from "@theme/themes";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import Button from "@shared-components/Button";
import IconButton from "@screens/IconButton";
import { useNavigation } from "@react-navigation/native";
import { ScanningScreenNavigationProp } from "navigation";
import { SCREENS } from "@shared-constants";
import Screen from "shared/screen/Screen";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import { responsiveStyles } from "utils/responsiveness/responsive";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import { localStrings } from "shared/localization";

interface UnidetifiedBagFormProps {}

const UnidetifiedBagForm: React.FC<UnidetifiedBagFormProps> = () => {
  const navigation = useNavigation<ScanningScreenNavigationProp>();
  return (
    <Screen
      withGradient={false}
      headerLeftSideComponent={
        <AVLogo
          style={{ width: responsiveStyles.width(24), resizeMode: "contain" }}
        />
      }
      headerRightSideComponent={<LogoutButton />}
    >
      {/* TODO: Add Search Logic as generic as possible to be able to use it in other screens */}
      {/* <View style={{ marginHorizontal: 20 }}>
        <SearchBar
          withNavigation
          rushHistory={true}
          screenName="FLIGHTSBAGSSEARCH"
          data={[]}
          filterKey="flightNumber"
          onFilterSuccess={() => {}}
        />
      </View> */}
      <View style={styles.container}>
        <Image source={images.bell} style={{}} />

        {/* <View style={{ width: "100%", paddingHorizontal: 30 }}></View> */}
        <View style={styles.unidentifiedBagcontainer}>
          <TextWrapper fontFamily={fonts.poppins.bold} style={{ fontSize: 22 }}>
            {localStrings.UnidentifiedBag}
          </TextWrapper>
          <TextWrapper
            fontFamily={fonts.poppins.regular}
            style={{ fontSize: 14, textAlign: "center", marginHorizontal: 25 }}
            text={localStrings.unidentifiedDescription}
          />
          <View style={{ paddingHorizontal: 50 }}>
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
                paddingHorizontal: 55,
              }}
              labelStyle={{
                fontFamily: fonts.poppins.regular,
                // flex: 1,
                width: "100%",
                textAlign: "center",
                color: "white",
              }}
              disabled={false}
              onPress={() => {
                navigation.navigate(SCREENS.UNIDENTIFIEDBAG);
              }}
              icon={() => (
                <IconButton name={"scan"} customStyle={{ marginVertical: 1 }} />
              )}
            >
              {/* <TextWrapper color="white" text="Start Your Work" style={{}} /> */}
              {localStrings.scanUnidentifiedBag}
            </Button>
          </View>
        </View>
      </View>
    </Screen>
  );
};
const styles = StyleSheet.create({
  container: {
    // flex: 1,
    // marginTop: -100,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "red",
  },
  unidentifiedBagcontainer: {
    // flex: 1,
    // marginTop: 40,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "red",
  },
});
export default UnidetifiedBagForm;
