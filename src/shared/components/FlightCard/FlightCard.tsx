import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import MaterialCommunityIcon from "react-native-vector-icons/MaterialCommunityIcons";
import Text from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { localStrings } from "shared/localization";
import { formatApiDate } from "utils/date";

export type State =
  | "In Progress" // English
  | "Finished"
  | "Pending"
  | "En cours" // French
  | "En attente"
  | "Terminé";

interface FlightCardProps {
  flightNumber: string;
  status: string;
  state?: State;
  belt?: string;
  bagNumber?: string;
  airline: string;
  flightClass?: string | null;
  time?: string;
  bagCreationDate?: string;
  onCardPress: () => void;
  onActionPress?: () => void;
  customStyle?: object;
}

const FlightCardButton = ({
  onPress,
  state,
}: {
  onPress: () => void;
  state?: State;
}) => {
  if (state === localStrings.Finished) {
    return (
      <TouchableOpacity
        style={styles.finishedButton}
        onPress={onPress}
      >
        <Icon name="history" size={24} color="#555" />
        <Text
          style={styles.buttonText}
          fontFamily={fonts.poppins.semiBold}
          color="#4B4B4B"
        >
          {localStrings.viewScannedBags}
        </Text>
      </TouchableOpacity>
    );
  }
  if (state === localStrings.inProgress) {
    return (
      <TouchableOpacity
        style={styles.inProgressButton}
        onPress={onPress}
      >
        <MaterialCommunityIcon name="line-scan" size={24} color="#507EEE" />
        <Text
          style={styles.buttonText}
          fontFamily={fonts.poppins.semiBold}
          color="#507EEE"
        >
          {localStrings.continueScanning}
        </Text>
      </TouchableOpacity>
    );
  }
  if (state === localStrings.pending) {
    return (
      <TouchableOpacity
        style={styles.pendingButton}
        onPress={onPress}
      >
        <MaterialCommunityIcon name="line-scan" size={24} color="#FFFFFF" />
        <Text
          style={styles.buttonText}
          fontFamily={fonts.poppins.semiBold}
          color="#FFFFFF"
        >
          {localStrings.startScanning}
        </Text>
      </TouchableOpacity>
    );
  }
  return null;
};

export const getStatusStyles = (status: string) => {
  switch (status) {
    case localStrings.CHECK_IN_OPEN:
      return {
        borderColor: "#4CAF50",
        backgroundColor: "#E8F5E9",
        color: "#4CAF50",
      };
    case localStrings.CHECK_IN_CLOSED:
      return {
        borderColor: "#F44336",
        backgroundColor: "#FFEBEE",
        color: "#F44336",
      };
    case localStrings.CONFIRMED:
      return {
        borderColor: "#2196F3",
        backgroundColor: "#E3F2FD",
        color: "#2196F3",
      };
    case localStrings.DELAYED:
      return {
        borderColor: "#FFC107",
        backgroundColor: "#FFF8E1",
        color: "#FFC107",
      };
    case localStrings.DEPARTED:
      return {
        borderColor: "#673AB7",
        backgroundColor: "#EDE7F6",
        color: "#673AB7",
      };
    case localStrings.LANDED:
      return {
        borderColor: "#00BCD4",
        backgroundColor: "#E0F7FA",
        color: "#00BCD4",
      };
    case localStrings.GATE_OPEN:
      return {
        borderColor: "#8BC34A",
        backgroundColor: "#F1F8E9",
        color: "#8BC34A",
      };
    case localStrings.GATE_CLOSED:
      return {
        borderColor: "#FF5722",
        backgroundColor: "#FBE9E7",
        color: "#FF5722",
      };
    case localStrings.NO_OPERATION:
      return {
        borderColor: "#9E9E9E",
        backgroundColor: "#FAFAFA",
        color: "#9E9E9E",
      };
    case localStrings.RESCHEDULED:
      return {
        borderColor: "#3F51B5",
        backgroundColor: "#E8EAF6",
        color: "#3F51B5",
      };
    case localStrings.BOARDING:
      return {
        borderColor: "#FF9800",
        backgroundColor: "#FFF3E0",
        color: "#FF9800",
      };
    case localStrings.ON_TIME:
      return {
        borderColor: "#8BC34A",
        backgroundColor: "#F1F8E9",
        color: "#8BC34A",
      };
    default:
      return {
        borderColor: "#FF5252",
        backgroundColor: "#FFF4F4",
        color: "#FF5252",
      };
  }
};

const FlightCard: React.FC<FlightCardProps> = ({
  belt,
  time,
  state,
  status,
  airline,
  flightClass,
  bagNumber,
  onCardPress,
  flightNumber,
  onActionPress,
  bagCreationDate,
  customStyle,
}) => {
  const statusStyles = getStatusStyles(status);
  // Flight class from the API: "D" = departure, "A" = arrival.
  const flightClassLabel = flightClass?.trim().toUpperCase();

  return (
    <TouchableOpacity onPress={onCardPress} style={[styles.card, customStyle]}>
      {/* Top Row "FlightNumber and time" */}
      <View
        style={[
          styles.row,
          {
            justifyContent: "space-between",
            marginBottom: 13,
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
            style={styles.labelText}
            fontFamily={fonts.poppins.regular}
            color="#7D7D7D"
          >
            {localStrings.flightnumber}
          </Text>
          <Text
            style={styles.labelText}
            fontFamily={fonts.poppins.medium}
            color="#040404"
          >
            {flightNumber}
          </Text>
        </View>
        <View
          style={[
            styles.row,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          {!bagNumber && (
            <Icon
              name="clock-o"
              size={responsiveStyles.scaleSize(24)}
              color="#555"
            />
          )}
          <Text
            style={styles.timeText}
            fontFamily={fonts.poppins.medium}
            color="#040404"
          >
            {bagNumber ? `Bag#${bagNumber}` : formatApiDate(time)}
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
          {status && (
            <Text
              style={[
                styles.pill,
                {
                  borderColor: statusStyles.borderColor,
                  backgroundColor: statusStyles.backgroundColor,
                  marginRight: 1,
                  fontSize: responsiveStyles.fontSize(10),
                },
              ]}
              color={statusStyles.color}
            >
              {status}
            </Text>
          )}
          {belt && (
            <Text
              style={[
                styles.pill,
                {
                  marginHorizontal: 1,
                  borderColor: "#C7C7C7",
                  fontSize: responsiveStyles.fontSize(10),
                },
              ]}
              color="#7D7D7D"
            >
              {belt.trim()}
            </Text>
          )}
          {flightClassLabel && (
            <Text
              style={[
                styles.pill,
                {
                  marginHorizontal: 1,
                  borderColor: "#C7C7C7",
                  fontSize: responsiveStyles.fontSize(10),
                },
              ]}
              color="#7D7D7D"
            >
              {flightClassLabel}
            </Text>
          )}
          {airline && (
            <Text
              style={[
                styles.pill,
                {
                  marginLeft: 1,
                  borderColor: "#C7C7C7",
                  fontSize: responsiveStyles.fontSize(10),
                },
              ]}
              color="#7D7D7D"
            >
              {airline}
            </Text>
          )}
        </View>

        {state && (
          <Text
            style={[
              styles.pill,
              {
                borderColor:
                  // eslint-disable-next-line no-nested-ternary
                  state === localStrings.pending
                    ? "#C7C7C7"
                    : state === localStrings.inProgress
                    ? "#78C0FD"
                    : "#34C402",
                backgroundColor:
                  // eslint-disable-next-line no-nested-ternary
                  state === localStrings.inProgress
                    ? "#EEF7FF"
                    : state === localStrings.Finished
                    ? "#E2FCD9"
                    : undefined,
                fontSize: responsiveStyles.fontSize(10),
              },
            ]}
            color={
              // eslint-disable-next-line no-nested-ternary
              state === localStrings.pending
                ? "#C7C7C7"
                : state === localStrings.inProgress
                ? "#78C0FD"
                : "#34C402"
            }
          >
            {state}
          </Text>
        )}

        {bagCreationDate && (
          <Text
            color={"#7D7D7D"}
            style={styles.smallText}
          >
            {formatApiDate(bagCreationDate)}
          </Text>
        )}
      </View>
      {state && onActionPress && (
        <View style={styles.actionButtonWrapper}>
          <FlightCardButton onPress={onActionPress} state={state} />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: responsiveStyles.width(3),
    marginBottom: responsiveStyles.height(1),
    backgroundColor: "#fff",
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
  buttonText: {
    fontSize: 16,
    marginHorizontal: 10,
  },
  labelText: {
    fontSize: responsiveStyles.fontSize(14),
  },
  smallText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  actionButtonWrapper: {
    marginTop: 15,
  },
  finishedButton: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: responsiveStyles.height(1),
    borderColor: "#4B4B4B",
  },
  inProgressButton: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#507EEE",
    paddingVertical: responsiveStyles.height(1),
  },
  pendingButton: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 8,
    borderColor: "#002788",
    backgroundColor: "#002788",
    paddingVertical: responsiveStyles.height(1),
  },
  timeText: {
    fontSize: responsiveStyles.fontSize(14),
    marginHorizontal: 4,
  },
});

export default FlightCard;
