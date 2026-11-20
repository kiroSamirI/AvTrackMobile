/* eslint-disable camelcase */
import React, { useCallback, useEffect, useRef, useState } from "react";
// import React, { useEffect, useMemo, useState } from "react";
// import { useTheme } from "@react-navigation/native";
/**
 * ? Local Imports
 */
/**
 * ? Shared Imports
 */

// import createStyles from "./HomeScreen.style";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import Screen from "shared/screen/Screen";
import { ThunkDispatch } from "redux-thunk";
import { RootState } from "utils/store";
import { AnyAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import {
  getArrivedFlights,
  getNotArrivedFlights,
} from "utils/store/actions/flights";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import { useIsFocused, useNavigation } from "@react-navigation/native";

import {
  clearArrivedFlightsData,
  clearNotArrivedFlightsData,
} from "utils/store/slices/flights";
import { Flight } from "shared/@types/Flight";
import FlightCard, { State } from "@shared-components/FlightCard/FlightCard";
import fonts from "@fonts";
import { SCREENS } from "@shared-constants";
import { FlightDetailsScreenNavigationProp } from "navigation";
import { IBottomSheetRef } from "@shared-components/BottomSheet/BottomSheet";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { localStrings } from "shared/localization";

export const getStatus = (status: string) => {
  const statusMap: { [key: string]: string | undefined } = {
    CKO: localStrings.CHECK_IN_OPEN,
    CLO: localStrings.CHECK_IN_CLOSED,
    CON: localStrings.CONFIRMED,
    DEL: localStrings.DELAYED,
    DEP: localStrings.DEPARTED,
    LAN: localStrings.LANDED,
    GOP: localStrings.GATE_OPEN,
    GCL: localStrings.GATE_CLOSED,
    NPS: localStrings.NO_OPERATION,
    REP: localStrings.RESCHEDULED,
    NBD: localStrings.BOARDING,
    OT: localStrings.ON_TIME,
  };

  return statusMap[status] || status;
};

interface HomeScreenProps {}

const HomeScreen: React.FC<HomeScreenProps> = () => {
  const [activeTab, setActiveTab] = useState<"Arrived" | "NotArrived">(
    "NotArrived",
  );
  const bottomSheetRef = useRef<IBottomSheetRef | null>(null);
  const isFocused = useIsFocused();
  const navigation = useNavigation<FlightDetailsScreenNavigationProp>();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const onFlightPress = (item: Flight) => {
    navigation.navigate(SCREENS.FLIGHTDETAILS, {
      flightPk: item.pk,
    });
  };

  const {
    arrivedFlights: {
      list: arrivedFlightList,
      endReached: arrivedFlightEndReached,
      isLoading: arrivedFlightsLoading,
      error: arrivedFlightsError,
    },
    notArrivedFlights: {
      list: notArrivedFlightList,
      endReached: notArrivedFlightEndReached,
      isLoading: notArrivedFlightsLoading,
      error: notArrivedFlightsError,
    },
    arrivedTotalCount,
    notArrivedTotalCount,
  } = useSelector((state: RootState) => state.flights);
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const { belt } = useSelector((state: RootState) => state?.belt);
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();

  const fetchArrivedFlights = useCallback(
    (pageNumber: number) =>
      dispatch(
        getArrivedFlights({
          page: pageNumber,
          belt: belt?.userBelt?.qr_for?.name || "",
        }),
      ),
    [dispatch, activeTab],
  );

  const fetchNotArrivedFlights = useCallback(
    (pageNumber: number) =>
      dispatch(
        getNotArrivedFlights({
          page: pageNumber,
          belt: belt?.userBelt?.qr_for?.name || "",
        }),
      ),
    [dispatch, activeTab],
  );

  useEffect(() => {
    if (activeTab === "Arrived") {
      dispatch(clearArrivedFlightsData());
      fetchArrivedFlights(1);
    } else {
      dispatch(clearNotArrivedFlightsData());
      fetchNotArrivedFlights(1);
    }
    return () => {
      dispatch(clearNotArrivedFlightsData());
      dispatch(clearArrivedFlightsData());
    };
  }, [activeTab, isFocused]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (activeTab === "Arrived") {
      dispatch(clearArrivedFlightsData());
      await fetchArrivedFlights(1);
    } else {
      dispatch(clearNotArrivedFlightsData());
      await fetchNotArrivedFlights(1);
    }
    setIsRefreshing(false);
  };

  const renderContent = () => {
    if (activeTab === "NotArrived") {
      return (
        <FlatListWithPagination
          list={notArrivedFlightList}
          isListLoading={notArrivedFlightsLoading}
          renderItem={({ item }: { item: Flight }) => (
            <FlightCard
              airline={item.airline_name}
              flightNumber={item.flight_number}
              belt={item.makeup_belt}
              status={getStatus(item?.status ?? "OT")}
              onCardPress={() => onFlightPress(item)}
              time={item.flight_time}
            />
          )}
          key={"not-arrived-list"}
          getNext={fetchNotArrivedFlights}
          endReached={notArrivedFlightEndReached}
          error={notArrivedFlightsError}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      );
    } else {
      return (
        <FlatListWithPagination
          list={arrivedFlightList}
          isListLoading={arrivedFlightsLoading}
          renderItem={({ item }: { item: Flight }) => (
            <FlightCard
              airline={item.airline_name}
              flightNumber={item.flight_number}
              belt={item.makeup_belt}
              onCardPress={() => onFlightPress(item)}
              status={getStatus(item?.status ?? "OT")}
              onActionPress={() => {
                // TODO: set selected flight when the card button is View scanned otherwise open the scanning flow
                // setSelectedFlight(item.pk);
                // getFlightBags(1);
                bottomSheetRef.current?.expand();
                navigation.navigate(SCREENS.SCANNING, {
                  type: "assignBags",
                  user_id: userInfo?.pk,
                  pk: item.pk,
                  beltName: belt?.userBelt?.qr_for?.name,
                  flight_date: item?.created_at,
                  status: item?.status || "",
                  withBack: true,
                });
              }}
              // there will be isFinished flag to add the isFinished state
              state={
                (item?.bags?.length > 0
                  ? localStrings.inProgress
                  : localStrings.pending) as State | undefined
              }
              time={item.flight_time}
            />
          )}
          key={"arrived-list"}
          getNext={fetchArrivedFlights}
          endReached={arrivedFlightEndReached}
          error={arrivedFlightsError}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      );
    }
  };

  return (
    <Screen
      withGradient={false}
      headerLeftSideComponent={
        <AVLogo
          style={{ width: responsiveStyles.width(24), resizeMode: "contain" }}
        />
      }
      headerRightSideComponent={<LogoutButton />}
    >
      <View style={styles.inlineStyle1}>
        <SearchBar
          withNavigation
          screenName="FLIGHTSBAGSSEARCH"
          data={[]}
          filterKey="flightNumber"
          onFilterSuccess={() => {}}
        />
      </View>
      <View style={styles.container}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "NotArrived" && styles.activeTab]}
            onPress={() => setActiveTab("NotArrived")}
          >
            <View style={styles.tabContent}>
              <View
                style={[
                  styles.circle,
                  activeTab === "NotArrived" && styles.activeCircle,
                ]}
              >
                <Text
                  style={[
                    styles.circleText,
                    activeTab === "NotArrived" && styles.activeCircleText,
                  ]}
                >
                  {notArrivedTotalCount}
                </Text>
              </View>
              <Text
                style={[
                  styles.tabText,
                  activeTab === "NotArrived" && styles.activeTabText,
                ]}
              >
                {localStrings.notArrived}
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "Arrived" && styles.activeTab]}
            onPress={() => setActiveTab("Arrived")}
          >
            <View style={styles.tabContent}>
              <View
                style={[
                  styles.circle,
                  activeTab === "Arrived" && styles.activeCircle,
                ]}
              >
                <Text
                  style={[
                    styles.circleText,
                    activeTab === "Arrived" && styles.activeCircleText,
                  ]}
                >
                  {arrivedTotalCount}
                </Text>
              </View>
              <Text
                style={[
                  styles.tabText,
                  activeTab === "Arrived" && styles.activeTabText,
                ]}
              >
                {localStrings.arrived}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.inlineStyle2}>{renderContent()}</View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  tabContainer: {
    flexDirection: "row",
    paddingVertical: responsiveStyles.scaleSize(3),
    backgroundColor: "#EEF3FF",
    borderRadius: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: responsiveStyles.scaleSize(8),
    paddingHorizontal: 15,
    borderRadius: 5,
    backgroundColor: "#EEF3FF",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 5,
  },
  activeTab: {
    backgroundColor: "#003366",
  },
  tabContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    width: 30,
    height: 25,
    borderRadius: 5,
    borderWidth: 1,
    marginTop: -2,
    borderColor: "#002788",
    justifyContent: "center",
    alignItems: "center",
    alignContent: "center",
    paddingTop: 1,
    marginRight: 5,
  },
  activeCircle: {
    backgroundColor: "#fff",
  },
  circleText: {
    fontSize: 16,
    alignContent: "center",
    color: "#002788",
    fontFamily: fonts.poppins.bold,
  },
  activeCircleText: {
    fontSize: 16,
    color: "#003366",
    fontFamily: fonts.poppins.semiBold,
  },
  tabText: {
    color: "#002788",
    fontSize: 16,
    fontFamily: fonts.poppins.semiBold,
  },
  activeTabText: {
    fontSize: 16,
    color: "#fff",
    fontFamily: fonts.poppins.semiBold,
  },

  inlineStyle1: { marginHorizontal: 20 },
  inlineStyle2: { flex: 1 },
});

export default HomeScreen;
