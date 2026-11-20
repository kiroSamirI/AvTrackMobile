import React, { useCallback, useState } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { SCREENS } from "@shared-constants";
import fonts from "@fonts";
import Screen from "shared/screen/Screen";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import { Loading } from "@shared-components/StateModal/StateModal";
import { TripsService } from "@services/Apis/trips";
import { Trip, TripDeliveryRequest, TripStatus } from "shared/@types/Trip";
import { localStrings } from "shared/localization";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { useApiState } from "utils/hooks";
import { RootStackParamList } from "navigation";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import Toast from "react-native-toast-message";
import DeliveryRequestCard from "./components/DeliveryRequestCard";
import SwipeToAction from "./components/SwipeToAction";
import { formatApiDate } from "utils/date";

type TripDetailsRouteProp = RouteProp<RootStackParamList, "TripDetails">;

const LabelAndValue = ({ label, value }: { label?: string; value: string }) => (
  <View style={styles.labelRow}>
    <TextWrapper
      style={styles.labelText}
      fontFamily={fonts.poppins.regular}
      color="#7D7D7D"
    >
      {label}
    </TextWrapper>
    <TextWrapper
      style={styles.valueText}
      fontFamily={fonts.poppins.medium}
      color="#040404"
    >
      {value}
    </TextWrapper>
  </View>
);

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

const TripDetails: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<TripDetailsRouteProp>();
  const { tripId } = route.params;
  const [statusLoading, setStatusLoading] = useState(false);
  const [takeLoadingId, setTakeLoadingId] = useState<string | null>(null);

  const fetchTrip = useCallback(async () => {
    return await TripsService.getTripById(tripId);
  }, [tripId]);

  const {
    state: { data, isLoading, error },
    refetchApi,
  } = useApiState<any, any, void>({
    apiCall: fetchTrip,
    isLazy: false,
  });

  const trip: Trip | undefined = data?.data || data;
  const isFinished = trip?.status === "Finished";
  const statusStyle = trip ? getStatusStyle(trip.status) : null;

  const handleStatusChange = useCallback(async () => {
    if (!trip || statusLoading) return;
    const newStatus: TripStatus =
      trip.status === "pending" ? "Started" : "Finished";

    setStatusLoading(true);
    try {
      await TripsService.updateTripStatus(tripId, newStatus);
      Toast.show({
        type: "success",
        text1:
          newStatus === "Started"
            ? localStrings.tripStarted
            : localStrings.tripFinished,
        visibilityTime: 2000,
      });
      refetchApi();
    } catch (err) {
      Toast.show({
        type: "error",
        text1: localStrings.somethingWentWrong,
        visibilityTime: 2000,
      });
    } finally {
      setStatusLoading(false);
    }
  }, [trip, tripId, statusLoading, refetchApi]);

  const handleTakeDeliveryRequest = useCallback(
    async (deliveryRequestId: string) => {
      setTakeLoadingId(deliveryRequestId);
      try {
        await TripsService.takeDeliveryRequest(deliveryRequestId);
        Toast.show({
          type: "success",
          text1: localStrings.success,
          visibilityTime: 2000,
        });
        refetchApi();
      } catch (err) {
        Toast.show({
          type: "error",
          text1: localStrings.somethingWentWrong,
          visibilityTime: 2000,
        });
      } finally {
        setTakeLoadingId(null);
      }
    },
    [refetchApi],
  );

  const handleViewDetails = useCallback(
    (deliveryRequest: TripDeliveryRequest) => {
      navigation.navigate(SCREENS.DELIVERYREQUESTDETAILS, {
        deliveryRequest,
      });
    },
    [navigation],
  );

  if (isLoading) {
    return (
      <Screen
        withBack
        whiteBackground
        onBack={() => navigation.goBack()}
        backButtonTitle={localStrings.tripDetails}
      >
        {Loading({
          width: 50,
          height: 50,
          marginHorizontal: "45%",
          marginVertical: "30%",
        })}
      </Screen>
    );
  }

  if (error || !trip) {
    return (
      <Screen
        withBack
        whiteBackground
        onBack={() => navigation.goBack()}
        backButtonTitle={localStrings.tripDetails}
      >
        <View style={styles.errorContainer}>
          <Icon
            name="warning"
            type={IconType.AntDesign}
            size={50}
            color="#002788"
          />
          <TextWrapper style={styles.errorText}>
            {localStrings.somethingWentWrong}
          </TextWrapper>
        </View>
      </Screen>
    );
  }

  const driverFullName = [trip.driver?.first_name, trip.driver?.last_name]
    .filter(Boolean)
    .join(" ");

  const swipeLabel =
    trip.status === "pending"
      ? localStrings.slideToStart
      : localStrings.slideToFinish;

  return (
    <Screen
      withBack
      whiteBackground
      onBack={() => navigation.goBack()}
      backButtonTitle={`${localStrings.trips} #${trip.pk}`}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Trip Info Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <TextWrapper
              fontFamily={fonts.poppins.semiBold}
              style={styles.sectionTitleText}
              color="#040404"
            >
              {localStrings.tripInfo}
            </TextWrapper>
            {statusStyle && (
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
                  style={styles.statusBadgeText}
                  fontFamily={fonts.poppins.medium}
                  color={statusStyle.color}
                >
                  {statusStyle.label}
                </TextWrapper>
              </View>
            )}
          </View>

          <LabelAndValue
            label={localStrings.driverName}
            value={driverFullName || trip.driver?.name || ""}
          />
          <LabelAndValue
            label={localStrings.carName}
            value={trip.car?.name || ""}
          />
          <LabelAndValue
            label={localStrings.carModel}
            value={trip.car?.model || ""}
          />
          <LabelAndValue
            label={localStrings.carCapacity}
            value={trip.car?.capacity?.toString() || ""}
          />
          <LabelAndValue
            label={localStrings.airport}
            value={trip.car?.airport?.name || ""}
          />
          {trip.from_date && (
            <LabelAndValue
              label={localStrings.fromDate}
              value={formatApiDate(trip.from_date)}
            />
          )}
          {trip.to_date && (
            <LabelAndValue label={localStrings.toDate} value={formatApiDate(trip.to_date)} />
          )}
          {trip.notes ? (
            <LabelAndValue
              label={localStrings.tripNotes}
              value={trip.notes}
            />
          ) : null}
        </View>

        {/* Delivery Requests Section */}
        <View style={styles.sectionTitleRow}>
          <TextWrapper
            fontFamily={fonts.poppins.semiBold}
            style={styles.sectionTitleText}
            color="#040404"
          >
            {localStrings.deliveryRequests}
          </TextWrapper>
          {trip.delivery_requests?.length > 0 && (
            <View style={styles.countBadge}>
              <TextWrapper
                style={styles.countBadgeText}
                fontFamily={fonts.poppins.medium}
                color="#002788"
              >
                {trip.delivery_requests.length.toString()}
              </TextWrapper>
            </View>
          )}
        </View>

        {trip.delivery_requests?.length > 0 ? (
          trip.delivery_requests.map((dr: TripDeliveryRequest) => (
            <View key={dr.pk} style={styles.deliveryCardWrapper}>
              <DeliveryRequestCard
                deliveryRequest={dr}
                onViewDetails={() => handleViewDetails(dr)}
                onTakeForDelivery={() => handleTakeDeliveryRequest(dr.pk)}
                isTakeLoading={takeLoadingId === dr.pk}
                showActions={!isFinished}
              />
            </View>
          ))
        ) : (
          <TextWrapper
            style={styles.emptyText}
            fontFamily={fonts.poppins.regular}
            color="#7D7D7D"
          >
            {localStrings.noDeliveryRequests}
          </TextWrapper>
        )}

        {/* Swipe to change status */}
        {!isFinished && (
          <SwipeToAction
            label={swipeLabel}
            onSwipeComplete={handleStatusChange}
            isLoading={statusLoading}
          />
        )}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  sectionCard: {
    borderRadius: 10,
    marginHorizontal: 15,
    marginTop: 10,
    padding: 16,
    backgroundColor: "#F9F9F9",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  labelText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  valueText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitleText: {
    fontSize: responsiveStyles.fontSize(14),
  },
  statusBadgeText: {
    fontSize: responsiveStyles.fontSize(10),
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  countBadge: {
    marginLeft: 8,
    backgroundColor: "#E8EDF5",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countBadgeText: {
    fontSize: responsiveStyles.fontSize(11),
  },
  deliveryCardWrapper: {
    marginHorizontal: 15,
  },
  emptyText: {
    textAlign: "center",
    marginVertical: 20,
    fontSize: responsiveStyles.fontSize(12),
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    marginTop: 10,
  },
});

export default TripDetails;
