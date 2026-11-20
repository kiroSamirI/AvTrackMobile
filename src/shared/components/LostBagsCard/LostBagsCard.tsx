import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { localStrings } from "shared/localization";
// import { FontAwesome } from "@expo/vector-icons";

interface LostBagsCardProps {
  requestNumber: string;
  time: string;
  flightNumber: string;
  airline: string;
  status: string;
}

const LostBagsCard: React.FC<LostBagsCardProps> = ({
  requestNumber,
  time,
  flightNumber,
  airline,
  status,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.requestText}>Lost Request #{requestNumber}</Text>
        <View style={styles.timeContainer}>
          {/* <FontAwesome name="clock-o" size={20} color="gray" /> */}
          <Text style={styles.timeText}>{time}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Text style={styles.flightText}> {localStrings.flightnumber} </Text>
        <Text style={styles.flightNumber}>{flightNumber}</Text>
      </View>
      <View style={styles.tagsContainer}>
        <View style={styles.row2}>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{airline}</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>B1</Text>
          </View>
        </View>

        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#C7C7C7",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  requestText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  timeContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    marginLeft: 4,
    color: "gray",
    fontSize: 16,
  },
  flightText: {
    marginTop: 8,
    fontSize: 14,
    color: "gray",
  },
  flightNumber: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 4,
  },
  tagsContainer: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "space-between",
    alignItems: "center",
  },
  tag: {
    borderColor: "#e0e0e0",
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 6,
    marginRight: 8,
  },
  tagText: {
    fontSize: 12,
    color: "#666",
  },
  statusContainer: {
    alignItems: "center",
    backgroundColor: "#E2FCD9",
    borderColor: "#34C402",
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 6,
    justifyContent: "center",
    textAlignVertical: "center",
  },
  statusText: {
    color: "#34C402",
    fontSize: 16,
    fontWeight: "bold",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  row2: {
    flexDirection: "row",
  },
});

export default LostBagsCard;
