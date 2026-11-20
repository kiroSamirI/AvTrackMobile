//import liraries
import fonts from "@fonts";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import React from "react";
import { View, StyleSheet } from "react-native";
import { TouchableWithoutFeedback } from "react-native-gesture-handler";
import Icon from "react-native-vector-icons/FontAwesome";

import { FlightData } from "shared/@types/LostRequest";
import { localStrings } from "shared/localization";
import { responsiveStyles } from "utils/responsiveness/responsive";
const LabelAndValue = ({
  label,
  number,
  createdAt,
  value,
}: {
  label?: string;
  value?: string;
  number?: string;
  createdAt?: string;
}) => (
  <View style={styles.LabelAndValue}>
    <View style={styles.labelRow}>
      {label && (
        <TextWrapper style={styles.label} color={"#7D7D7D"}>
          {label}
        </TextWrapper>
      )}

      {value && <TextWrapper style={styles.label}>{value}</TextWrapper>}
      {number && <TextWrapper style={styles.label}>{number}</TextWrapper>}
    </View>
    {/* <View style={{ flexDirection: "row" }}> */}
    {/* {createdAt && (
      <View style={{ backgroundColor: "blue", flexDirection: "row" }}>
        <IconButton
          name={"clock"}
          customStyle={{ marginTop: -8, marginRight: -3 }}
        />
        <TextWrapper>{createdAt}</TextWrapper>
      </View>
    )} */}
    {/* </View> */}
  </View>
);
// create a component
const HistoryCard = ({
  LostRequestNumber,
  flightNo,
  status,
  belt,
  airline,
  onCardPress,
  createdAt,
}: {
  LostRequestNumber: string;
  flightNo: string;
  status: string;
  belt?: string;
  airline?: string;
  onCardPress: ((item: FlightData) => void) | (() => void);
  createdAt: string;
}) => {
  return (
    <TouchableWithoutFeedback onPress={onCardPress as () => void}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          {LabelAndValue({
            label: localStrings?.lostRequest,
            number: `#${LostRequestNumber}`,
            createdAt: createdAt,
          })}
          {createdAt && (
            <View style={styles.createdAtRow}>
              {/* <IconButton
                name={"clock"}
                customStyle={{ marginTop: -8, marginLeft: -5, marginRight: -3 }}
              /> */}
              <Icon
                name="clock-o"
                size={responsiveStyles.scaleSize(24)}
                color="#555"
                style={styles.clockIcon}
              />
              <TextWrapper>{createdAt}</TextWrapper>
            </View>
          )}
        </View>
        {/* {LabelAndValue({
          label: localStrings.flightnumber,
          value: flightNo,
        })} */}
        <View style={styles.detailsSection}>
          <View style={styles.statusRow}>
            {airline && (
              <View style={styles.containermeduim}>
                <TextWrapper color={"#7D7D7D"}>{airline}</TextWrapper>
              </View>
            )}
            {belt && (
              <View style={styles.containerSmall}>
                <TextWrapper color={"#7D7D7D"}>{belt}</TextWrapper>
              </View>
            )}
            <View style={styles.badge}>
              <TextWrapper color="#34C402">
                {status ? status : "sent"}
              </TextWrapper>
            </View>
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

// define your styles
const styles = StyleSheet.create({
  container: {
    // justifyContent: "space-between",
    borderWidth: 1,
    padding: 10,
    paddingLeft: 5,
    marginVertical: 4,
    borderRadius: 5,
    marginHorizontal: ".5%",
    borderColor: "#C7C7C7",
  },
  badge: {
    borderWidth: 1,
    justifyContent: "center",
    padding: 3,
    height: 30,
    borderRadius: 5,
    width: "13%",
    marginLeft: "85%",
    backgroundColor: "#E2FCD9",
    borderColor: "#34C402",
  },
  LabelAndValue: {
    justifyContent: "space-between",
    flexDirection: "row",
    fontFamily: fonts.poppins.regular,
  },
  labelRow: {
    flexDirection: "row",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  createdAtRow: {
    flexDirection: "row",
  },
  clockIcon: {
    marginHorizontal: 5,
  },
  label: {
    color: "#7D7D7D",
    fontFamily: fonts.poppins.regular,
  },
  detailsSection: {
    flexDirection: "column",
    marginTop: 20,
    width: "100%",
  },
  statusRow: {
    flexDirection: "row",
    alignContent: "center",
    alignItems: "center",
    justifyContent: "space-between",
  },
  containerSmall: {
    borderWidth: 1,
    padding: 3,
    height: 35,
    borderRadius: 5,
    marginHorizontal: 10,
    borderColor: "#C7C7C7",
  },
  containermeduim: {
    borderWidth: 1,
    justifyContent: "center",
    padding: 3,
    height: 35,
    alignContent: "center",
    alignItems: "center",
    borderRadius: 5,
    borderColor: "#C7C7C7",
  },
});

//make this component available to the app
export default HistoryCard;
