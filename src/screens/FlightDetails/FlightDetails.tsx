/* eslint-disable camelcase */
import React, { FC, useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useApiState } from "shared/Hooks/useApiState";
import { FlightsService } from "@services/Apis/flights";
import {
  BagDetailsScreenNavigationProp,
  FlightDetailsScreenRouteProp,
} from "navigation";
import Screen from "shared/screen/Screen";
import fonts from "@fonts";
import BottomSheetModal from "@shared-components/Modal";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import { BottomSheetView } from "@gorhom/bottom-sheet";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { Flight } from "shared/@types/Flight";
import { SCREENS } from "@shared-constants";
import { useSelector } from "react-redux";
import { RootState } from "utils/store";
import { localStrings } from "shared/localization";
import Report from "@shared-components/Report/Report";
import useKeyboardInfo from "utils/hooks/UseKeyboardInfo";
import { getStatusStyles } from "@shared-components/FlightCard/FlightCard";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { getStatus } from "@screens/Home/HomeScreen";
import Logger from "utils/Logger";
import { formatApiDate, formatApiTimeOnly } from "utils/date";

interface FlightsDetailsProps {}
// const getStatus = (status: string) => {
//   const statusMap: { [key: string]: string } = {
//     CKO: "Check-in open",
//     CLO: "Check-in closed",
//     CON: "Confirmed",
//     DEL: "Delayed",
//     DEP: "Departed",
//     LAN: "Landed",
//     GOP: "Gate open",
//     GCL: "Gate closed",
//     NPS: "No operation",
//     REP: "Rescheduled",
//     NBD: "Boarding",
//     OT: "On-Time",
//   };

//   return statusMap[status] || status;
// };

const FlightInfoCard = ({ flight }: { flight?: Flight }) => {
  const statusStyles = getStatusStyles(getStatus(flight?.status ?? "OT"));

  return (
    <View style={styles.cardContainer}>
      <View style={styles.infoRow}>
        <Text
          style={styles.label}
          fontFamily={fonts.poppins.regular}
          color="#7D7D7D"
        >
          {localStrings.flightnumber}
        </Text>
        <Text style={styles.value}>{flight?.flight_number}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text
          style={styles.label}
          fontFamily={fonts.poppins.regular}
          color="#7D7D7D"
        >
          {localStrings.arrivalTime}
        </Text>
        <Text style={styles.value}>{formatApiTimeOnly(flight?.flight_time)}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text
          style={styles.label}
          fontFamily={fonts.poppins.regular}
          color="#7D7D7D"
        >
          {localStrings.flightTime}
        </Text>
        <Text style={styles.value}>{formatApiDate(flight?.flight_time)}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text
          style={styles.label}
          fontFamily={fonts.poppins.regular}
          color="#7D7D7D"
        >
          {localStrings.airline}
        </Text>
        <Text style={styles.value}>{flight?.airline_name}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text
          style={styles.label}
          fontFamily={fonts.poppins.regular}
          color="#7D7D7D"
        >
          {localStrings.flightTime}
        </Text>
        <Text
          style={[
            styles.pill,
            styles.statusPill,
            {
              borderColor: statusStyles.borderColor,
              backgroundColor: statusStyles.backgroundColor,
            },
          ]}
          color={statusStyles.color}
        >
          {getStatus(flight?.status ?? "OT")}
        </Text>
      </View>
      <View style={styles.infoRow}>
        <Text
          style={styles.label}
          fontFamily={fonts.poppins.regular}
          color="#7D7D7D"
        >
          {localStrings.Belt}
        </Text>
        <View style={styles.beltContainer}>
          <Text
            style={styles.value}
            color="#7D7D7D"
          >{`B${flight?.makeup_belt}`}</Text>
        </View>
      </View>
    </View>
  );
};

const FlightsDetails: FC<FlightsDetailsProps> = () => {
  const route = useRoute<FlightDetailsScreenRouteProp>();
  const navigation = useNavigation<BagDetailsScreenNavigationProp>();
  const [bags, setBags] = useState<BagResult[] | []>([]);
  const [query, setQuery] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [reportModalVisible, setReportModalVisible] = useState<boolean>(false);
  const [endReached, setEndReached] = useState<boolean>(false);
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const { belt } = useSelector((state: RootState) => state.belt);

  const bottomSheetRef = useRef<BottomSheetModalMethods | null>(null);
  const { keyboardHeight } = useKeyboardInfo();

  const fetchFlightDetails = useCallback(async () => {
    return await FlightsService.getFlightDetails({
      flightPk: route.params.flightPk,
    });
  }, [route.params.flightPk]);

  const fetchFlightBags = useCallback(
    async (pageNumber?: number) => {
      Logger.debug("flightDetails", { pageNumber });
      return await FlightsService.getFlightBags({
        flight_id: route.params.flightPk,
        page: pageNumber || 1,
        bag_tag_no: query,
      });
    },
    [route.params.flightPk, query],
  );

  const {
    state: { data, isLoading, error },
  } = useApiState({
    apiCall: fetchFlightDetails,
  });

  Logger.debug("flightDetails", { flightdata: data });

  const {
    state: { data: bagsData, isLoading: bagsLoading, error: bagsError },
    lazyApiCall: getFlightBags,
  } = useApiState<any, any, number>({
    apiCall: fetchFlightBags,
  });

  useEffect(() => {
    bottomSheetRef.current?.snapToIndex(0);
  }, []);

  useEffect(() => {
    if (keyboardHeight > 0) {
      bottomSheetRef.current?.snapToIndex(2);
    }
  }, [keyboardHeight]);

  useEffect(() => {
    Logger.debug("flightDetails", { bagsData });
    if (bagsData) {
      setBags([...bags, ...bagsData]);
    }
    if (bagsData === null) {
      setEndReached(true);
    }
  }, [bagsData]);

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      setBags([]);
      setResetPage(true);
      timeOut = setTimeout(() => {
        getFlightBags(1);
        setResetPage(false);
      }, 1000);
    }

    return () => clearTimeout(timeOut);
  }, [query]);

  return (
    <Screen
      backButtonTitle={`Flight ${
        // eslint-disable-next-line no-nested-ternary
        data?.flight_number
          ? data?.flight_number
          : error
          ? localStrings.somethingWentWrong
          : "loading..."
      }`}
      withBack={true}
      whiteBackground={true}
      onBack={() => {
        navigation.goBack();
      }}
      headerRightSideComponent={
        <TouchableOpacity
          onPress={() => {
            setReportModalVisible(true);
          }}
        >
          <Text fontFamily={fonts.poppins.semiBold} color="#E60000">
            {localStrings.reportButtonTitle}
          </Text>
        </TouchableOpacity>
      }
    >
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        style={styles.flightInfoScrollView}
      >
        {isLoading ? (
          <View>
            <Text color="black">Loading...</Text>
          </View>
        ) : (
          <FlightInfoCard flight={data} />
        )}
      </ScrollView>
      <BottomSheetModal
        autoOpen
        enableClose={false}
        bottomSheetModalRef={bottomSheetRef}
      >
        <BottomSheetView style={styles.bottomSheetContent}>
          {/* add header here */}
          <View style={styles.bottomSheetHeader}>
            <View style={styles.scannedBagsRow}>
              <Text
                style={styles.scannedBagsText}
                color="#040404"
                fontFamily={fonts.poppins.semiBold}
              >
                {localStrings.scannedBags}
              </Text>
              <Text
                style={styles.bagsCountText}
                fontFamily={fonts.poppins.bold}
                color="#002788"
              >{`(${bags.length})`}</Text>
            </View>
            <TouchableOpacity
              style={styles.addMoreButton}
              onPress={() => {
                Logger.debug("flightDetails", "Navigating to scanning", {
                  beltName: belt.userBelt?.qr_for?.name,
                });
                navigation.navigate(SCREENS.SCANNING, {
                  type: "assignBags",
                  user_id: userInfo?.pk,
                  pk: data?.pk,
                  beltName: belt.userBelt?.qr_for?.name,
                  flight_date: data?.created_at,
                  status: data?.status || "",
                });
              }}
            >
              <Icon
                size={21}
                name="line-scan"
                type={IconType.MaterialCommunityIcons}
                color="#507EEE"
              />
              <Text
                style={styles.addMoreText}
                color="#002788"
                fontFamily={fonts.poppins.semiBold}
              >
                {localStrings.addMore}
              </Text>
            </TouchableOpacity>
          </View>
          <SearchBar
            data={[]}
            filterKey="flightNumber"
            onFilterSuccess={() => {}}
            customStyle={styles.searchBar}
            onCustomFilter={(text: string) => {
              setQuery(text);
              Logger.debug("flightDetails", { text });
            }}
          />
          <FlatListWithPagination
            list={bags}
            resetPage={resetPage}
            customStyle={styles.bagsList}
            renderItem={({ item }: { item: BagResult }) => (
              <TouchableOpacity
                onPress={() =>
                  navigation.push("BagDetails", {
                    bag: item,
                    submitBtnStatus: "RUSH",
                  })
                }
                style={styles.bagCard}
              >
                <View style={styles.bagCardHeader}>
                  <View style={styles.bagCodeRow}>
                    <Icon
                      type={IconType.Feather}
                      name="check"
                      size={24}
                      color="#34C402"
                    />
                    <Text
                      style={styles.bagCodeText}
                      color="#7D7D7D"
                      fontFamily={fonts.poppins.regular}
                    >
                      {localStrings.bagCode}
                    </Text>
                  </View>
                  <Text
                    style={styles.bagTagText}
                    fontFamily={fonts.poppins.medium}
                    color="#040404"
                  >
                    {`#${item.bag_tag_no}`}
                  </Text>
                </View>
                <View style={styles.bagCardFooter}></View>
              </TouchableOpacity>
            )}
            isListLoading={bagsLoading}
            endReached={endReached}
            getNext={getFlightBags}
            error={bagsError}
          />
        </BottomSheetView>
      </BottomSheetModal>

      <Report
        reportedItem={`Flight ${data?.flight_number}`}
        isVisible={reportModalVisible}
        onClose={() => {
          setReportModalVisible(false);
        }}
        modelId={route.params.flightPk}
      />
    </Screen>
  );
};

export default FlightsDetails;

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#F9F9F9",
    padding: 10,
    borderRadius: 5,
    marginHorizontal: 10,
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
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
  },
  statusPill: {
    marginRight: 1,
    fontSize: responsiveStyles.fontSize(10),
  },
  value: {
    fontSize: 16,
    color: "gray",
  },
  beltContainer: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#C7C7C7",
    backgroundColor: "#FDFDFD",
    justifyContent: "center",
    alignItems: "center",
  },
  flightInfoScrollView: {
    marginTop: 110,
    width: "95%",
    position: "absolute",
    marginHorizontal: 10,
  },
  bottomSheetContent: {
    margin: 10,
    paddingBottom: 60,
  },
  bottomSheetHeader: {
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scannedBagsRow: {
    flexDirection: "row",
  },
  scannedBagsText: {
    fontSize: 16,
  },
  bagsCountText: {
    marginHorizontal: 5,
    fontSize: 16,
  },
  addMoreButton: {
    flexDirection: "row",
  },
  addMoreText: {
    fontSize: 15,
    marginHorizontal: 6,
  },
  searchBar: {
    marginBottom: 10,
  },
  bagsList: {
    marginHorizontal: 0,
  },
  bagCard: {
    padding: 20,
    borderColor: "#C7C7C7",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
  },
  bagCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bagCodeRow: {
    flexDirection: "row",
  },
  bagCodeText: {
    fontSize: 16,
    marginHorizontal: 5,
  },
  bagTagText: {
    fontSize: 16,
  },
  bagCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
