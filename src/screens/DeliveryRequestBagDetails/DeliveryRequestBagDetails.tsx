import React, { useCallback, useEffect, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { TouchableOpacity } from "react-native-gesture-handler";
import LottieView from "lottie-react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import Share from "react-native-share";
import RNHTMLtoPDF from "react-native-html-to-pdf";
import _ from "lodash";
import fonts from "@fonts";
import Screen from "shared/screen/Screen";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import Report from "@shared-components/Report/Report";
import Button from "@shared-components/Button";
import { BagsService } from "@services/Apis/Bags";
import { BagHistory } from "shared/@types/Flight";
import { localStrings } from "shared/localization";
import { lotties } from "@theme/themes";
import { generateDeliveryRequestQRCodeTemplate } from "@utils";
import { useApiState } from "utils/hooks";
import { responsiveStyles } from "utils/responsiveness/responsive";
import Logger from "utils/Logger";
import { RootStackParamList } from "navigation";
import Timeline from "shared/components/Timeline";
import { formatApiDate } from "utils/date";

type DeliveryRequestBagDetailsRouteProp = RouteProp<
  RootStackParamList,
  "DeliveryRequestBagDetails"
>;

interface DeliveryRequestBagResponse {
  pk: string;
  scan_time: string;
  bag_tag_no: string;
  bag_history: any[];
  flight: any | null;
  bag_tag_url: string | null;
  user: {
    pk: string;
    name: string;
    first_name: string;
    last_name: string | null;
    user_type: string;
    device_type: string;
    email: string;
    organization: string;
    role: { pk: number; name: string; can_delete: number }[];
    status: boolean;
    created_at: string;
  };
  status: string;
  unloaded_data: any | null;
  created_at: string;
}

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
    case "delivered":
      return {
        backgroundColor: "#E2FCD9",
        borderColor: "#34C402",
        color: "#34C402",
      };
    case "rush":
      return {
        backgroundColor: "#FFF8E1",
        borderColor: "#FFA000",
        color: "#FFA000",
      };
    case "delivery request":
      return {
        backgroundColor: "#E8EDF5",
        borderColor: "#002788",
        color: "#002788",
      };
    default:
      return {
        backgroundColor: "#F5F5F5",
        borderColor: "#9E9E9E",
        color: "#9E9E9E",
      };
  }
};

const mapTransactionTimeLine = (
  timelineData: BagHistory[],
): { time: string; status: string }[] => {
  return (
    timelineData?.map((item: BagHistory) => ({
      time: item?.created_at,
      status: item?.new_status || "",
    })) || []
  );
};

const DeliveryRequestBagDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<DeliveryRequestBagDetailsRouteProp>();
  const { bag } = route.params;
  const [reportModalVisible, setReportModalVisible] = useState<boolean>(false);

  const getBagDetails = useCallback(async () => {
    return await BagsService.getBagDetails({ bagId: bag.pk });
  }, [bag.pk]);

  const {
    lazyApiCall: getBagDetailsLazy,
    state: { data: bagDetails, isLoading },
  } = useApiState<DeliveryRequestBagResponse>({
    apiCall: getBagDetails,
    isLazy: true,
  });

  useEffect(() => {
    if (bag.pk) {
      getBagDetailsLazy();
    }
  }, [bag.pk]);

  const statusStyle = getStatusStyle(bagDetails?.status || bag.status);

  const downloadBagTag = async () => {
    try {
      const tagUrl = bagDetails?.bag_tag_url || bag.bag_tag_url;
      if (!tagUrl) return;

      const options = {
        html: generateDeliveryRequestQRCodeTemplate({
          bagTagNo: bagDetails?.bag_tag_no || bag.bag_tag_no || "",
          scanTime: formatApiDate(bagDetails?.scan_time || bag.scan_time),
          status: bagDetails?.status || bag.status || "",
          createdAt: formatApiDate(bagDetails?.created_at || bag.created_at),
          qrCodeUrl: tagUrl,
        }),
        base64: true,
      };

      const pdf = await RNHTMLtoPDF.convert(options);

      if (pdf.base64) {
        await Share.open({
          title: "Share PDF",
          url: `data:application/pdf;base64,${pdf.base64}`,
          type: "application/pdf",
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message !== "User did not share") {
        Logger.debug(
          "DeliveryRequestBagDetails",
          "download failed",
          error.message,
        );
      }
    }
  };

  return (
    <Screen
      backButtonTitle={`${localStrings.bags} #${bag.bag_tag_no}`}
      titleProps={{
        fontFamily: fonts.poppins.semiBold,
        bottom: 8,
        marginLeft: -60,
      }}
      withBack={true}
      whiteBackground={true}
      onBack={() => navigation.goBack()}
      headerRightSideComponent={
        <TouchableOpacity onPress={() => setReportModalVisible(true)}>
          <TextWrapper fontFamily={fonts.poppins.semiBold} color="#E60000">
            {localStrings.reportButtonTitle}
          </TextWrapper>
        </TouchableOpacity>
      }
    >
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.loadingAnimation}
            autoPlay={true}
            progress={1}
          />
        </View>
      ) : (
        <>
          {/* Status Header */}
          <View style={styles.headerCard}>
            <View style={styles.headerRow}>
              <TextWrapper
                fontFamily={fonts.poppins.semiBold}
                style={styles.bagIdText}
                color="#040404"
              >
                {`${localStrings.bagTag} #${
                  bagDetails?.bag_tag_no || bag.bag_tag_no
                }`}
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
                  {bagDetails?.status || bag.status}
                </TextWrapper>
              </View>
            </View>
          </View>

          {/* Bag Info Section */}
          <View style={styles.sectionCard}>
            <SectionTitle title={localStrings.bagInfo} />
            <LabelAndValue
              label={localStrings.bagTag}
              value={bagDetails?.bag_tag_no || bag.bag_tag_no || ""}
            />
            <LabelAndValue
              label={localStrings.scanTime}
              value={formatApiDate(bagDetails?.scan_time || bag.scan_time)}
            />
            <LabelAndValue
              label={localStrings.createdAt}
              value={formatApiDate(bagDetails?.created_at || bag.created_at)}
            />
            {!_.isEmpty(bagDetails?.bag_history?.[0]?.created_at) && (
              <LabelAndValue
                label={localStrings.firstScan}
                value={formatApiDate(bagDetails?.bag_history?.[0]?.created_at)}
              />
            )}
            {!_.isEmpty(
              bagDetails?.bag_history?.[bagDetails?.bag_history?.length - 1]
                ?.created_at,
            ) && (
              <LabelAndValue
                label={localStrings.lastScan}
                value={formatApiDate(
                  bagDetails?.bag_history?.[bagDetails?.bag_history?.length - 1]
                    ?.created_at,
                )}
              />
            )}
          </View>

          {/* Bag Tag QR Code */}
          {(bagDetails?.bag_tag_url || bag.bag_tag_url) && (
            <View style={styles.qrSection}>
              <Image
                source={{
                  uri:
                    (bagDetails?.bag_tag_url || bag.bag_tag_url) ?? undefined,
                }}
                resizeMode="cover"
                style={styles.qrImage}
              />
              <Button
                onPress={() => {
                  downloadBagTag();
                }}
              >
                <Icon
                  type={IconType.FontAwesome5}
                  name="download"
                  color={"white"}
                />
                <TextWrapper
                  text="Download"
                  fontFamily={fonts.poppins.semiBold}
                  color="white"
                  style={styles.downloadButtonText}
                />
              </Button>
            </View>
          )}

          {/* Scanned By Section */}
          {bagDetails?.user && (
            <View style={styles.sectionCard}>
              <SectionTitle title={localStrings.scannedBy} />
              <LabelAndValue
                label={localStrings.driverName}
                value={bagDetails.user.name || ""}
              />
              <LabelAndValue
                label={localStrings.Email}
                value={bagDetails.user.email || ""}
              />
              {bagDetails.user.organization ? (
                <LabelAndValue
                  label={localStrings.organization}
                  value={bagDetails.user.organization}
                />
              ) : null}
              {bagDetails.user.role?.[0]?.name ? (
                <LabelAndValue
                  label={localStrings.role}
                  value={bagDetails.user.role[0].name}
                />
              ) : null}
            </View>
          )}

          {/* Transaction History */}
          {!_.isEmpty(bagDetails?.bag_history) && (
            <TextWrapper color="#7D7D7D" style={styles.transactionStyle}>
              {localStrings.transactionHistory}
            </TextWrapper>
          )}
          <Timeline
            timelineData={mapTransactionTimeLine(
              (bagDetails?.bag_history as BagHistory[]) || [],
            )}
          />
        </>
      )}
      <Report
        reportedItem={`Bag ${bag.pk}`}
        isVisible={reportModalVisible}
        onClose={() => setReportModalVisible(false)}
        modelId={bag.pk}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 150,
  },
  loadingAnimation: {
    width: 70,
    height: 70,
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
  bagIdText: {
    fontSize: responsiveStyles.fontSize(16),
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 5,
    paddingVertical: 2,
    paddingHorizontal: 10,
  },
  statusBadgeText: {
    fontSize: responsiveStyles.fontSize(11),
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
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  labelText: {
    fontSize: responsiveStyles.fontSize(12),
  },
  valueText: {
    fontSize: responsiveStyles.fontSize(12),
    maxWidth: "60%",
  },
  qrSection: {
    flexDirection: "column",
    marginBottom: 10,
    alignItems: "center",
  },
  qrImage: {
    width: 170,
    height: 170,
    marginBottom: 10,
  },
  downloadButtonText: {
    margin: 5,
  },
  transactionStyle: {
    marginTop: 5,
    marginHorizontal: responsiveStyles.fontSize(16),
  },
});

export default DeliveryRequestBagDetails;
