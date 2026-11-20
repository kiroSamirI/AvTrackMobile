import React, { useRef, useEffect } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
  Linking,
} from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import { SCREENS } from "@shared-constants";
import fonts from "@fonts";
import Screen from "shared/screen/Screen";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import BottomSheetModal from "@shared-components/Modal";
import { TripBag } from "shared/@types/Trip";
import { localStrings } from "shared/localization";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootStackParamList } from "navigation";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";
import { formatApiDate } from "utils/date";

type DeliveryRequestDetailsRouteProp = RouteProp<
  RootStackParamList,
  "DeliveryRequestDetails"
>;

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

const SectionTitle = ({ title }: { title?: string }) => (
  <TextWrapper
    fontFamily={fonts.poppins.semiBold}
    style={styles.sectionTitle}
    color="#040404"
  >
    {title}
  </TextWrapper>
);

const getStatusStyle = (status: string) => {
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

const DeliveryRequestDetails: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<DeliveryRequestDetailsRouteProp>();
  const { deliveryRequest } = route.params;
  const bottomSheetRef = useRef<BottomSheetModalMethods>(null);
  const isRTL = useLanguageStore((s) => s.isRTL);

  const statusStyle = getStatusStyle(deliveryRequest.status);
  const passengerName = `${deliveryRequest.first_name} ${deliveryRequest.last_name}`;
  const airportName = deliveryRequest.airport?.[0]?.name || "";
  const airlineName = deliveryRequest.airline?.[0]?.name || "";
  const areaName = deliveryRequest.from_area?.[0]?.name || "";
  const hasBags = deliveryRequest.bags?.length > 0;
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

  useEffect(() => {
    if (hasBags) {
      bottomSheetRef.current?.present();
    }
  }, [hasBags]);

  const handleBagPress = (bag: TripBag) => {
    navigation.navigate(SCREENS.DELIVERYREQUESTBAGDETAILS, {
      bag: {
        pk: bag.pk,
        scan_time: bag.scan_time,
        bag_tag_no: bag.bag_tag_no,
        status: bag.status,
        bag_tag_url: bag.bag_tag_url || null,
        created_at: bag.created_at,
      },
    });
  };

  return (
    <Screen
      withBack
      whiteBackground
      onBack={() => navigation.goBack()}
      backButtonTitle={`${localStrings.deliveryRequestDetails}`}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with status */}
        <View style={styles.headerCard}>
          <View style={styles.headerRow}>
            <TextWrapper
              fontFamily={fonts.poppins.semiBold}
              style={styles.requestIdText}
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
                style={styles.statusBadgeText}
                fontFamily={fonts.poppins.medium}
                color={statusStyle.color}
              >
                {deliveryRequest.status}
              </TextWrapper>
            </View>
          </View>
          {hasLocation ? (
            <TouchableOpacity style={styles.mapButton} onPress={openMaps}>
              <Icon
                name="map-marker"
                type={IconType.FontAwesome}
                size={responsiveStyles.scaleSize(16)}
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
        </View>

        {/* Passenger Info Section */}
        <View style={styles.sectionCard}>
          <SectionTitle title={localStrings.passengerInfo} />
          <LabelAndValue label={localStrings.passenger} value={passengerName} />
          <LabelAndValue
            label={localStrings.phone}
            value={deliveryRequest.phone || ""}
          />
          <LabelAndValue
            label={localStrings.email}
            value={deliveryRequest.email || ""}
          />
          <LabelAndValue
            label={localStrings.address}
            value={deliveryRequest.address || ""}
          />
          <LabelAndValue
            label={localStrings.country}
            value={deliveryRequest.country || ""}
          />
        </View>

        {/* Flight Info Section */}
        <View style={styles.sectionCard}>
          <SectionTitle title={localStrings.flightInfo} />
          {airlineName ? (
            <LabelAndValue label={localStrings.airline} value={airlineName} />
          ) : null}
          {airportName ? (
            <LabelAndValue label={localStrings.airport} value={airportName} />
          ) : null}
          {areaName ? (
            <LabelAndValue label={localStrings.area} value={areaName} />
          ) : null}
          <LabelAndValue
            label={localStrings.flightDate}
            value={formatApiDate(deliveryRequest.flight_date)}
          />
          <LabelAndValue
            label={localStrings.flightTime}
            value={formatApiDate(deliveryRequest.flight_time)}
          />
          <LabelAndValue
            label={localStrings.deliveryType}
            value={deliveryRequest.type || ""}
          />
          <LabelAndValue
            label={localStrings.itemCount}
            value={deliveryRequest.item_count?.toString() || "0"}
          />
        </View>

        {/* Notes */}
        {deliveryRequest.notes ? (
          <View style={styles.sectionCard}>
            <SectionTitle title={localStrings.tripNotes} />
            <TextWrapper
              style={styles.notesText}
              fontFamily={fonts.poppins.regular}
              color="#4B4B4B"
            >
              {deliveryRequest.notes}
            </TextWrapper>
          </View>
        ) : null}
      </ScrollView>

      {/* Bags Bottom Sheet Modal */}
      {hasBags && (
        <BottomSheetModal
          bottomSheetModalRef={bottomSheetRef}
          enableClose={false}
          autoOpen={true}
          snapPoints={["15%", "30%", "80%"]}
        >
          <BottomSheetView style={styles.bottomSheetContent}>
            <View style={styles.bagsTitleRow}>
              <TextWrapper
                fontFamily={fonts.poppins.semiBold}
                style={styles.bagsTitleText}
                color="#040404"
              >
                {localStrings.bags}
              </TextWrapper>
              <View style={styles.countBadge}>
                <TextWrapper
                  style={styles.countBadgeText}
                  fontFamily={fonts.poppins.medium}
                  color="#002788"
                >
                  {deliveryRequest.bags.length.toString()}
                </TextWrapper>
              </View>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.bagsScrollContent}
            >
              {deliveryRequest.bags.map((bag) => (
                <TouchableOpacity
                  key={bag.pk}
                  style={styles.bagCard}
                  onPress={() => handleBagPress(bag)}
                  activeOpacity={0.7}
                >
                  <View style={styles.bagRow}>
                    <View style={styles.bagInfoRow}>
                      <Icon
                        name="tag"
                        type={IconType.AntDesign}
                        size={responsiveStyles.scaleSize(12)}
                        color="#7D7D7D"
                      />
                      <TextWrapper
                        style={styles.bagTagText}
                        fontFamily={fonts.poppins.medium}
                        color="#040404"
                      >
                        {bag.bag_tag_no}
                      </TextWrapper>
                    </View>
                    <View style={styles.bagRightSection}>
                      <View
                        style={[styles.bagStatusPill, styles.bagStatusBadge]}
                      >
                        <TextWrapper
                          style={styles.bagStatusText}
                          color="#002788"
                        >
                          {bag.status}
                        </TextWrapper>
                      </View>
                      <Icon
                        name={isRTL ? "left" : "right"}
                        type={IconType.AntDesign}
                        size={responsiveStyles.scaleSize(12)}
                        color="#7D7D7D"
                        style={styles.bagChevronIcon}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </BottomSheetView>
        </BottomSheetModal>
      )}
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
  headerCard: {
    marginHorizontal: 15,
    marginTop: 10,
    padding: 16,
    backgroundColor: "#F9F9F9",
    borderRadius: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 10,
  },
  sectionCard: {
    borderRadius: 10,
    marginHorizontal: 15,
    marginTop: 12,
    padding: 16,
    backgroundColor: "#F9F9F9",
  },
  sectionTitle: {
    fontSize: responsiveStyles.fontSize(14),
    marginBottom: 10,
  },
  labelText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  valueText: {
    fontSize: responsiveStyles.fontSize(12),
    maxWidth: "60%",
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#002788",
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  mapButtonText: {
    fontSize: responsiveStyles.fontSize(12),
    marginLeft: 6,
  },
  requestIdText: {
    fontSize: responsiveStyles.fontSize(16),
  },
  statusBadgeText: {
    fontSize: responsiveStyles.fontSize(11),
  },
  notesText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  bagsTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  bagsTitleText: {
    fontSize: responsiveStyles.fontSize(14),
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
  bagsScrollContent: {
    paddingBottom: 40,
  },
  bagCard: {
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 6,
    padding: 10,
    marginBottom: 6,
    backgroundColor: "#fff",
  },
  bagRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bagInfoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bagTagText: {
    fontSize: responsiveStyles.fontSize(12),
    marginLeft: 6,
  },
  bagRightSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  bagStatusPill: {
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  bagStatusBadge: {
    borderColor: "#002788",
    backgroundColor: "#E8EDF5",
  },
  bagStatusText: {
    fontSize: responsiveStyles.fontSize(9),
  },
  bagChevronIcon: {
    marginLeft: 8,
  },
  bottomSheetContent: {
    flex: 1,
    padding: 16,
  },
});

export default DeliveryRequestDetails;
