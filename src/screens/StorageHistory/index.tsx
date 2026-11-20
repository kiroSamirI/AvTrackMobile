import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import React, { useCallback, useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import ReactNativeCalendarStrip from "react-native-calendar-strip";
import Screen from "shared/screen/Screen";
import { Calendar } from "react-native-calendars";
import Button from "@shared-components/Button";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "utils/store";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { ThunkDispatch } from "redux-thunk";
import { AnyAction } from "@reduxjs/toolkit";
import { getAllHistory } from "utils/store/actions/historyStorage";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import { useNavigation } from "@react-navigation/native";
import { processData } from "./historyStorage.helper";
import { Flight } from "shared/@types/historyStorage";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import { clearhistoryStorageInfo } from "utils/store/slices/historyStorage";
import { localStrings } from "shared/localization";
import { getStatus } from "@screens/Home/HomeScreen";
import Logger from "utils/Logger";

const CalendarStrip = ReactNativeCalendarStrip as any;

function isFlight(obj: any): obj is Flight {
  return "is_finished" in obj && "flight_number" in obj;
}

function isBag(obj: any): obj is BagResult {
  return "bag_tag_no" in obj && "flight" in obj;
}
const StorageHistory = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const { isLoading, error, flight, lostRequests, bags } = useSelector(
    (state: RootState) => state.historyStorage,
  );
  const navigation = useNavigation();

  const handleDateSelected = (date: Date) => {
    setSelectedDate(new Date(date));
    // setResetPage(true);
    // setPage(1);
    // setTimeout(() => {
    //   console.log({ timeOutPage: page });
    //   fetchHistoryStorage(page);
    //   setResetPage(false);
    // }, 1000);
  };

  const handleHeaderSelected = () => {
    setCalendarVisible(true);
  };

  const handleDayPress = (day: { dateString: string }) => {
    setSelectedDate(new Date(day?.dateString));
    setCalendarVisible(false);
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    let month = "" + (d.getMonth() + 1);
    let day = "" + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = "0" + month;
    if (day.length < 2) day = "0" + day;

    return [year, month, day].join("-");
  };

  const fetchHistoryStorage = useCallback(
    (pageNumber: number) =>
      dispatch(
        getAllHistory({
          page: pageNumber,
          createdAt: formatDate(selectedDate) as any,
        }),
      ),
    [dispatch],
  );

  useEffect(() => {
    dispatch(clearhistoryStorageInfo());
    fetchHistoryStorage(1);
    return () => {
      dispatch(clearhistoryStorageInfo());
    };
  }, []);

  useEffect(() => {
    let timeOut: number;
    if (selectedDate) {
      dispatch(clearhistoryStorageInfo());
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("StorageHistory", { timeOutPage: page });
        dispatch(
          getAllHistory({
            page: page,
            createdAt: formatDate(selectedDate) as any,
          }),
        );
        setResetPage(false);
      }, 200);
    }

    return () => {
      clearTimeout(timeOut);
      dispatch(clearhistoryStorageInfo());
    };
  }, [selectedDate]);

  function filterDuplicates(list: any[]) {
    const seenPks = new Set();
    const filteredList = list?.filter((bag: any) => {
      if (seenPks?.has(bag.pk)) {
        return false;
      } else {
        seenPks.add(bag.pk);
        return true;
      }
    });

    return filteredList;
  }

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
        {/* <SearchBar
          withNavigation
          data={[]}
          onFilterSuccess={() => {}}
          filterKey=""
        /> */}
        <SearchBar
          withNavigation
          data={[]}
          screenName={"STORAGESEARCH"}
          onFilterSuccess={() => {}}
          filterKey=""
        />
      </View>
      {/* <View style={styles.container}> */}
      <CalendarStrip
        scrollable
        selectedDate={selectedDate}
        onDateSelected={handleDateSelected as any}
        onHeaderSelected={handleHeaderSelected}
        style={styles.inlineStyle2}
        calendarColor={"white"}
        calendarHeaderStyle={{ color: "black" }}
        // onHeaderSelected={(data) => {
        //   console.log("alooo", data);
        // }}
        innerStyle={{ flex: 1 }}
        calendarHeaderContainerStyle={{ marginBottom: 10 }}
        markedDatesStyle={{ backgroundColor: "red" }}
        dayContainerStyle={{
          backgroundColor: "#A0BDFF",
          // marginBottom: 100,
          // height: 75,
          borderRadius: 20, // Remove borderRadius for rectangular shape
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
        }}
        highlightDateContainerStyle={{
          backgroundColor: "#002788",
          // borderRadius: 25,
          borderRadius: 20, // Remove borderRadius for rectangular shape
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
        }}
        dateContainerStyle={
          {
            borderRadius: 0, // Remove borderRadius for rectangular shape
            height: "100%",
            justifyContent: "center",
            alignItems: "center",
          } as any
        }
        showDate={true}
        dateNumberStyle={{ color: "white" }}
        dateNameStyle={{ color: "white" }}
        highlightDateNumberStyle={{ color: "white" }}
        highlightDateNameStyle={{ color: "white" }}
        disabledDateNameStyle={{ color: "grey" }}
        disabledDateNumberStyle={{ color: "grey" }}
        iconLeftStyle={{ marginBottom: 130, marginLeft: 40 }}
        iconRightStyle={{ marginBottom: 130, marginRight: 40 }}
        iconContainer={{
          margin: 0,
          padding: 0,
          height: 0,
          width: 0,
          backgroundColor: "red",
        }}
      />
      <Modal
        visible={isCalendarVisible}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.calendarContainer}>
            <Calendar
              onDayPress={handleDayPress}
              markedDates={{
                [formatDate(selectedDate)]: {
                  selected: true,
                  marked: true,
                  selectedColor: "#0D47A1",
                },
              }}
            />
            <Button onPress={() => setCalendarVisible(false)}>Done</Button>
          </View>
        </View>
      </Modal>
      <FlatListWithPagination
        list={processData({
          flight: filterDuplicates((flight?.list || []) as any[]),
          bags: filterDuplicates((bags?.list || []) as any[]),
          lostRequests: filterDuplicates(
            (lostRequests?.list || []) as any[],
          ) as any,
        })}
        error={error}
        resetPage={resetPage}
        endReached={
          flight.endReached && bags?.endReached && lostRequests.endReached
        }
        renderItem={({ item }: { item: (BagResult | Flight)[] }) => {
          if (isFlight(item)) {
            return (
              <FlightCard
                belt={item.makeup_belt}
                flightNumber={item?.flight_number || ""}
                airline={item?.airline_name || ""}
                status={getStatus(item?.status || "") || ""}
                time={item.flight_time}
                onCardPress={() => {}}
              />
            );
          }

          if (isBag(item)) {
            return (
              <FlightCard
                flightNumber={item.flight.flight_number}
                airline={item.flight.airline_name}
                status={item.bag_tag_no}
                bagNumber={item.bag_tag_no}
                bagCreationDate={item.created_at}
                onCardPress={() => {
                  (navigation as any).navigate("BagDetails", {
                    bag: item,
                  });
                }}
              />
            );
          }
          return null;
        }}
        isListLoading={isLoading}
        getNext={fetchHistoryStorage}
        emptyMessage={localStrings.emptyMessage}
      />
    </Screen>
  );
};

export default StorageHistory;

const styles = StyleSheet.create({
  // modalContainer: {
  //   flex: 1,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   backgroundColor: "rgba(0, 0, 0, 0.5)",
  // },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  calendarContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
  },

  inlineStyle1: { marginHorizontal: 20 },
  inlineStyle2: {
    // height: 140,
    // paddingTop: 20,
    // marginBottom: 10,
    height: 150,
    paddingTop: 20,
    paddingBottom: 10,
  },
});
