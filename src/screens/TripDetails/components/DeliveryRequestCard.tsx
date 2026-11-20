import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Linking,
} from "react-native";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { TripDeliveryRequest } from "shared/@types/Trip";
import { localStrings } from "shared/localization";
import Icon, { IconType } from "react-native-dynamic-vector-icons";

interface DeliveryRequestCardProps {
  deliveryRequest: TripDeliveryRequest;
  onViewDetails: () => void;
  onTakeForDelivery: () => void;
  isTakeLoading?: boolean;
  showActions?: boolean;
}

const getDeliveryStatusStyle = (status: string) => {
  switch (status?.toLowerCase()) {
    case "taken":
      return {
        backgroundColor: "#E2FCD9",
        borderColor: "#34C402",
        color: "#34C402",
      };
    case "pending":
      return {
        backgroundColor: "#FFF8E1",
        borderColor: "#FFA000",
        color: "#FFA000",
      };
    default:
      return {
        backgroundColor: "#F5F5F5",
        borderColor: "#9E9E9E",
        color: "#9E9E9E",
      };
  }
};

const DeliveryRequestCard: React.FC<DeliveryRequestCardProps> = ({
  deliveryRequest,
  onViewDetails,
  onTakeForDelivery,
  isTakeLoading = false,
  showActions = true,
}) => {
  const statusStyle = getDeliveryStatusStyle(deliveryRequest.status);
  const isTaken = deliveryRequest.status?.toLowerCase() === "taken";
  const passengerName = `${deliveryRequest.first_name} ${deliveryRequest.last_name}`;
  const airlineName = deliveryRequest.airline?.[0]?.name || "";
  const hasLocation = deliveryRequest.latitude && deliveryRequest.longitude;

  const openMaps = () => {
    const { latitude, longitude } = deliveryRequest;
    const url = Platform.select({
      ios: `maps:0,0?q=${latitude},${longitude}`,
      android: `geo:0,0?q=${latitude},${longitude}`,
    });
    if (url) {
      Linking.openURL(url);
    }
  };

  return (
    <View style={styles.card}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <TextWrapper
          style={styles.requestId}
          fontFamily={fonts.poppins.semiBold}
          color="#040404"
        >
          {`#${deliveryRequest.pk}`}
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
            {deliveryRequest.status}
          </TextWrapper>
        </View>
      </View>

      {/* Passenger */}
      <View style={styles.infoRow}>
        <Icon
          name="user"
          type={IconType.AntDesign}
          size={responsiveStyles.scaleSize(13)}
          color="#7D7D7D"
        />
        <TextWrapper
          style={styles.infoText}
          fontFamily={fonts.poppins.regular}
          color="#4B4B4B"
        >
          {passengerName}
        </TextWrapper>
      </View>

      {/* Airline */}
      {airlineName ? (
        <View style={styles.infoRow}>
          <Icon
            name="aircraft"
            type={IconType.Entypo}
            size={responsiveStyles.scaleSize(13)}
            color="#7D7D7D"
          />
          <TextWrapper
            style={styles.infoText}
            fontFamily={fonts.poppins.regular}
            color="#4B4B4B"
          >
            {airlineName}
          </TextWrapper>
        </View>
      ) : null}

      {/* Map Location */}
      {hasLocation ? (
        <TouchableOpacity style={styles.mapButton} onPress={openMaps}>
          <Icon
            name="map-marker"
            type={IconType.FontAwesome}
            size={responsiveStyles.scaleSize(14)}
            color="#fff"
          />
          <TextWrapper
            style={styles.mapButtonText}
            fontFamily={fonts.poppins.medium}
            color="#fff"
          >
            {localStrings.viewOnMap}
          </TextWrapper>
        </TouchableOpacity>
      ) : null}

      {/* Items + Type */}
      <View style={styles.pillsRow}>
        <View style={styles.pill}>
          <TextWrapper style={styles.pillText} color="#7D7D7D">
            {`${deliveryRequest.item_count} ${localStrings.itemCount}`}
          </TextWrapper>
        </View>
        <View style={[styles.pill, styles.secondaryPill]}>
          <TextWrapper style={styles.pillText} color="#7D7D7D">
            {deliveryRequest.type}
          </TextWrapper>
        </View>
        {deliveryRequest.bags?.length > 0 && (
          <View style={[styles.pill, styles.bagsPill]}>
            <TextWrapper style={styles.pillText} color="#002788">
              {`${deliveryRequest.bags.length} ${localStrings.bags}`}
            </TextWrapper>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.viewDetailsBtn} onPress={onViewDetails}>
          <TextWrapper
            style={styles.actionText}
            fontFamily={fonts.poppins.medium}
            color="#002788"
          >
            {localStrings.viewDetails}
          </TextWrapper>
        </TouchableOpacity>

        {showActions && (
          <TouchableOpacity
            style={[styles.takeBtn, isTaken && styles.takenBtn]}
            onPress={isTaken ? undefined : onTakeForDelivery}
            disabled={isTaken || isTakeLoading}
            activeOpacity={isTaken ? 1 : 0.7}
          >
            <TextWrapper
              style={styles.actionText}
              fontFamily={fonts.poppins.medium}
              color={isTaken ? "#34C402" : "#fff"}
            >
              {isTaken ? localStrings.taken : localStrings.takeForDelivery}
            </TextWrapper>
          </TouchableOpacity>
        )}
      </View>
    </View>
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  requestId: {
    fontSize: responsiveStyles.fontSize(14),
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
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#002788",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 4,
    alignSelf: "flex-start",
  },
  mapButtonText: {
    fontSize: responsiveStyles.fontSize(11),
    marginLeft: 6,
  },
  pillsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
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
  secondaryPill: {
    marginLeft: 6,
  },
  bagsPill: {
    marginLeft: 6,
    borderColor: "#002788",
    backgroundColor: "#E8EDF5",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    gap: 10,
  },
  viewDetailsBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#002788",
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
  },
  takeBtn: {
    flex: 1,
    backgroundColor: "#002788",
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
  },
  actionText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  takenBtn: {
    backgroundColor: "#E2FCD9",
    borderWidth: 1,
    borderColor: "#34C402",
  },
});

export default DeliveryRequestCard;
