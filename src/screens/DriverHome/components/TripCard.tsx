import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { Trip, TripStatus } from "shared/@types/Trip";
import { localStrings } from "shared/localization";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";
import { formatApiDate } from "utils/date";

interface TripCardProps {
  trip: Trip;
  onPress: () => void;
}

const getStatusStyle = (status: TripStatus) => {
  switch (status) {
    case "pending":
      return {
        backgroundColor: "#FFF8E1",
        borderColor: "#FFA000",
        color: "#FFA000",
        label: localStrings.tripStatusPending,
      };
    case "Started":
      return {
        backgroundColor: "#E3F2FD",
        borderColor: "#1976D2",
        color: "#1976D2",
        label: localStrings.tripStatusStarted,
      };
    case "Finished":
      return {
        backgroundColor: "#E2FCD9",
        borderColor: "#34C402",
        color: "#34C402",
        label: localStrings.tripStatusFinished,
      };
    default:
      return {
        backgroundColor: "#F5F5F5",
        borderColor: "#9E9E9E",
        color: "#9E9E9E",
        label: status,
      };
  }
};

const TripCard: React.FC<TripCardProps> = ({ trip, onPress }) => {
  const isRTL = useLanguageStore((s) => s.isRTL);
  const statusStyle = getStatusStyle(trip.status);
  const driverFullName = [trip.driver?.first_name, trip.driver?.last_name]
    .filter(Boolean)
    .join(" ");

  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      {/* Top Row: Trip ID + Status */}
      <View style={styles.topRow}>
        <TextWrapper
          style={styles.tripTitle}
          fontFamily={fonts.poppins.semiBold}
          color="#040404"
        >
          {`${localStrings.trips} #${trip.pk}`}
        </TextWrapper>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: statusStyle.backgroundColor,
              borderColor: statusStyle.borderColor,
            },
          ]}
        >
          <TextWrapper
            style={styles.statusText}
            fontFamily={fonts.poppins.medium}
            color={statusStyle.color}
          >
            {statusStyle.label}
          </TextWrapper>
        </View>
      </View>

      {/* Driver Info */}
      <View style={styles.infoRow}>
        <Icon
          name="user"
          type={IconType.AntDesign}
          size={responsiveStyles.scaleSize(14)}
          color="#7D7D7D"
        />
        <TextWrapper
          style={styles.infoText}
          fontFamily={fonts.poppins.regular}
          color="#4B4B4B"
        >
          {driverFullName || trip.driver?.name}
        </TextWrapper>
      </View>

      {/* Car Info */}
      <View style={styles.infoRow}>
        <Icon
          name="car"
          type={IconType.AntDesign}
          size={responsiveStyles.scaleSize(14)}
          color="#7D7D7D"
        />
        <TextWrapper
          style={styles.infoText}
          fontFamily={fonts.poppins.regular}
          color="#4B4B4B"
        >
          {`${trip.car?.name} - ${trip.car?.model}`}
        </TextWrapper>
      </View>

      {/* Dates Row */}
      {(trip.from_date || trip.to_date) && (
        <View style={styles.datesRow}>
          {trip.from_date && (
            <View style={styles.dateChip}>
              <Icon
                name="calendar"
                type={IconType.AntDesign}
                size={responsiveStyles.scaleSize(11)}
                color="#7D7D7D"
              />
              <TextWrapper
                style={styles.dateText}
                fontFamily={fonts.poppins.regular}
                color="#7D7D7D"
              >
                {`${localStrings.fromDate}: ${formatApiDate(trip.from_date)}`}
              </TextWrapper>
            </View>
          )}
          {trip.to_date && (
            <View style={styles.dateChip}>
              <Icon
                name="calendar"
                type={IconType.AntDesign}
                size={responsiveStyles.scaleSize(11)}
                color="#7D7D7D"
              />
              <TextWrapper
                style={styles.dateText}
                fontFamily={fonts.poppins.regular}
                color="#7D7D7D"
              >
                {`${localStrings.toDate}: ${formatApiDate(trip.to_date)}`}
              </TextWrapper>
            </View>
          )}
        </View>
      )}

      {/* Bottom Row: Pills */}
      <View style={styles.bottomRow}>
        <View style={styles.pillRow}>
          <View style={styles.pill}>
            <TextWrapper
              style={styles.pillText}
              color="#7D7D7D"
            >
              {trip.car?.airport?.name || ""}
            </TextWrapper>
          </View>
          {trip.delivery_requests?.length > 0 && (
            <View
              style={[
                styles.pill,
                {
                  borderColor: "#002788",
                  backgroundColor: "#E8EDF5",
                },
                styles.deliveryRequestsPill,
              ]}
            >
              <TextWrapper
                style={styles.pillText}
                color="#002788"
              >
                {`${trip.delivery_requests.length} ${localStrings.deliveryRequests}`}
              </TextWrapper>
            </View>
          )}
        </View>
        <Icon
          name={isRTL ? "left" : "right"}
          type={IconType.AntDesign}
          size={responsiveStyles.scaleSize(14)}
          color="#7D7D7D"
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 10,
    padding: responsiveStyles.width(3.5),
    backgroundColor: "#fff",
    marginBottom: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  tripTitle: {
    fontSize: responsiveStyles.fontSize(15),
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  statusText: {
    fontSize: responsiveStyles.fontSize(10),
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  infoText: {
    fontSize: responsiveStyles.fontSize(12),
    marginLeft: 8,
  },
  datesRow: {
    flexDirection: "row",
    marginTop: 6,
    gap: 8,
  },
  dateChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  dateText: {
    fontSize: responsiveStyles.fontSize(10),
    marginLeft: 4,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  pill: {
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  pillText: {
    fontSize: responsiveStyles.fontSize(10),
  },
  deliveryRequestsPill: {
    marginLeft: 6,
  },
});

export default TripCard;
