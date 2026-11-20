//import liraries
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import React from "react";
import { View, StyleSheet } from "react-native";
import Logger from "utils/Logger";

// create a component
const Toaster = (props: any) => {
  Logger.debug("toaster", { props }, "Toaster props");
  return (
    <View style={styles.container}>
      {/* <IconButton name={props?.typ ? "back" : "back"} /> */}
      <TextWrapper>aloo</TextWrapper>
    </View>
  );
};

// define your styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#2c3e50",
  },
});

//make this component available to the app
export default Toaster;
