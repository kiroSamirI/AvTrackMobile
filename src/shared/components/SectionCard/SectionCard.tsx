import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { responsiveStyles } from "utils/responsiveness/responsive";
import Logger from "utils/Logger";

interface SectionCardProps {
  sectionName: string;
  state?: "In Progress" | "Finished" | "Pending";
  bagCount: number;
  airline: string;
  bagCreationDate?: string;
  onCardPress: () => void;
}

const SectionCard: React.FC<SectionCardProps> = ({
  airline,
  bagCount,
  onCardPress,
  sectionName,
}) => {
  Logger.debug("SectionCard", { bagCount });
  return (
    <TouchableOpacity onPress={onCardPress} style={styles.card}>
      {/* Top Row "FlightNumber and time" */}
      <View
        style={[
          styles.row,
          {
            justifyContent: "space-between",
            marginBottom: responsiveStyles.height(1),
            alignItems: "center",
          },
        ]}
      >
        <View
          style={[
            styles.row,
            {
              alignItems: "center",
            },
          ]}
        >
          <Text
            style={{ fontSize: responsiveStyles.fontSize(16) }}
            fontFamily={fonts.poppins.medium}
            color="#040404"
          >
            {sectionName}
          </Text>
        </View>
      </View>
      <View
        style={[
          styles.row,
          { justifyContent: "space-between", alignItems: "center" },
        ]}
      >
        <View
          style={[
            styles.row,
            { alignItems: "center", justifyContent: "space-between" },
          ]}
        >
          <Text
            style={[
              styles.pill,
              {
                marginRight: 2,
                borderColor: "#C7C7C7",
                fontSize: responsiveStyles.fontSize(10),
              },
            ]}
            color="#7D7D7D"
          >
            {airline}
          </Text>
          <Text
            style={[
              styles.pill,
              {
                borderColor: "#FF5252",
                backgroundColor: "#FFF4F4",
                marginLeft: 4,
                fontSize: responsiveStyles.fontSize(10),
              },
            ]}
            color="#FF5252"
          >
            {`${bagCount} bags`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: responsiveStyles.width(3),
    backgroundColor: "#fff",
    marginBottom: 5,
  },
  row: {
    flexDirection: "row",
  },
  pill: {
    borderWidth: 1,
    borderRadius: 5,
    padding: responsiveStyles.scaleSize(3),
    paddingBottom: -1,
    justifyContent: "center",
    textAlign: "center",
    alignItems: "center",
  },
});

export default SectionCard;
