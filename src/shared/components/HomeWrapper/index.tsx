//import liraries
import { IRNTextProps } from "@freakycoder/react-native-custom-text";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import React from "react";
import { View, StyleSheet } from "react-native";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";

interface ITextWrapperProps extends IRNTextProps {
  children?: React.ReactNode;
  customStyle?: object;
  withoutBelt?: boolean;
}
// create a component
const HomeWrapper: React.FC<ITextWrapperProps> = ({
  children,
  customStyle,
  withoutBelt,
}) => {
  return (
    <Screen
      withGradient={false}
      contentContainerStyle={{ paddingBottom: 30 }}
      headerLeftSideComponent={
        <AVLogo
          style={{ width: responsiveStyles.width(24), resizeMode: "contain" }}
        />
      }
      headerRightSideComponent={withoutBelt ? <></> : <LogoutButton />}
    >
      <View style={styles.searchContainer}>
        {/* TODO: Add Search Logic as generic as possible to be able to use it in other screens */}
        <SearchBar
          withNavigation
          data={[]}
          filterKey="flightNumber"
          onFilterSuccess={() => {}}
          customStyle={{ marginTop: -18 }}
        />
      </View>
      <View style={customStyle ? customStyle : styles.container}>
        {children}
      </View>
    </Screen>
  );
};

// define your styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "red",
  },
  searchContainer: {
    padding: 20,
  },
});

//make this component available to the app
export default HomeWrapper;
