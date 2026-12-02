import { useNavigation, useRoute } from "@react-navigation/native";
import { getStatus } from "@screens/Home/HomeScreen";
import { FlightsService } from "@services/Apis/flights";
import Button from "@shared-components/Button";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import { SCREENS } from "@shared-constants";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Modal, StyleSheet, TextInput, View } from "react-native";
import Toast from "react-native-toast-message";
import { Calendar } from "react-native-calendars";
import ReactNativeCalendarStrip from "react-native-calendar-strip";
import { Flight } from "shared/@types/Flight";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";

const CalendarStrip = ReactNativeCalendarStrip as any;

const toDate = (value: Date | string | { toDate?: () => Date }) => {
  if (value instanceof Date) {
    return value;
  }
  if (value && typeof value === "object" && value.toDate) {
    return value.toDate();
  }
  return new Date(value);
};

const noonOn = (value: Date) => {
  const date = new Date(value);
  date.setHours(12, 0, 0, 0);
  return date;
};

const isWithinLastMonth = (value: Date) => {
  const inputDate = new Date(value);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
  oneMonthAgo.setHours(0, 0, 0, 0);
  return inputDate >= oneMonthAgo && inputDate <= today;
};

const formatDate = (date: Date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const startOfDay = (value: Date) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfDay = (value: Date) => {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
};

const lastMonthStart = () => {
  const date = new Date();
  date.setMonth(date.getMonth() - 1);
  return startOfDay(date);
};

const formatHeaderDate = (date: Date) =>
  date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const StoreFlights = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const {
    areaId,
    areaName,
    status,
    airlineId,
    airlineName,
    purpose,
    airportId,
    userId,
    beltName,
  } = route.params ?? {};
  const isMisrouted = purpose === "misrouted";
  const [selectedDate, setSelectedDate] = useState(() => noonOn(new Date()));
  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const [originalAirline, setOriginalAirline] = useState("");
  const [originalFlight, setOriginalFlight] = useState("");
  const minDate = lastMonthStart();
  const maxDate = endOfDay(new Date());

  const getFlights = useCallback(
    async (date?: Date) =>
      FlightsService.getAirLineFlights({
        airlineId,
        date: noonOn(date ?? selectedDate),
      }),
    [airlineId, selectedDate],
  );

  const {
    lazyApiCall: fetchFlights,
    state: { data: flights, isLoading, error },
  } = useApiState({ apiCall: getFlights as any, isLazy: true });

  useEffect(() => {
    fetchFlights(noonOn(selectedDate));
  }, [airlineId, selectedDate]);

  const selectDate = (value: Date | string | { toDate?: () => Date }) => {
    const nextDate = toDate(value);
    if (!isWithinLastMonth(nextDate)) {
      Alert.alert(
        localStrings.invalidDate || "",
        localStrings.alertDescription || "",
      );
      return;
    }
    setSelectedDate(nextDate);
    setCalendarVisible(false);
  };

  const openScanning = (flight: Flight) => {
    if (isMisrouted) {
      if (!originalAirline.trim() || !originalFlight.trim()) {
        Toast.show({ type: "error", text1: localStrings.empty });
        return;
      }
      navigation.navigate(SCREENS.SCANNING, {
        type: "LOSTBAGS",
        withBack: true,
        title: flight.flight_number,
        pk: flight.pk,
        user_id: userId,
        airportId,
        beltName,
        airlineId,
        isMisrouted: true,
        originalAirline: originalAirline.trim(),
        originalFlight: originalFlight.trim(),
      });
      return;
    }
    navigation.navigate(SCREENS.SCANNING, {
      type: "addBagToSectionStore",
      withBack: true,
      title: flight.flight_number,
      pk: flight.pk,
      sectionInfo: {
        sectionID: areaId,
        status,
        sectionName: areaName,
        flightId: flight.pk,
        airlineId,
      },
    });
  };

  return (
    <Screen
      withBack
      whiteBackground
      backButtonTitle={airlineName || localStrings.flightnumber}
      onBack={() => navigation.goBack()}
    >
      <CalendarStrip
        scrollable
        selectedDate={selectedDate}
        startingDate={selectedDate}
        minDate={minDate}
        maxDate={maxDate}
        datesWhitelist={[{ start: minDate, end: maxDate }]}
        onDateSelected={selectDate}
        onHeaderSelected={() => setCalendarVisible(true)}
        style={styles.calendarStrip}
        calendarColor="white"
        headerText={formatHeaderDate(selectedDate)}
        calendarHeaderStyle={{ color: "black" }}
        innerStyle={{ flex: 1 }}
        calendarHeaderContainerStyle={{ marginBottom: 10 }}
        dayContainerStyle={styles.day}
        highlightDateContainerStyle={styles.selectedDay}
        dateContainerStyle={styles.dateContainer}
        showDate
        dateNumberStyle={{ color: "white" }}
        dateNameStyle={{ color: "white" }}
        highlightDateNumberStyle={{ color: "white" }}
        highlightDateNameStyle={{ color: "white" }}
        disabledDateNameStyle={{ color: "grey" }}
        disabledDateNumberStyle={{ color: "grey" }}
        iconLeftStyle={styles.iconLeft}
        iconRightStyle={styles.iconRight}
        iconContainer={styles.iconContainer}
      />
      <Modal visible={isCalendarVisible} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.calendarContainer}>
            <Calendar
              current={formatDate(selectedDate)}
              minDate={formatDate(minDate)}
              maxDate={formatDate(maxDate)}
              onDayPress={(day) => selectDate(day.dateString)}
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
      {isMisrouted ? (
        <View style={styles.originalFields}>
          <TextInput
            value={originalAirline}
            onChangeText={setOriginalAirline}
            placeholder={localStrings.originalAirline}
            placeholderTextColor="#9A9A9A"
            style={styles.input}
          />
          <TextInput
            value={originalFlight}
            onChangeText={setOriginalFlight}
            placeholder={localStrings.originalFlight}
            placeholderTextColor="#9A9A9A"
            style={styles.input}
          />
        </View>
      ) : null}
      <FlatListWithPagination
        list={((flights as any)?.data || []) as Flight[]}
        emptyStateTitle={localStrings.emptystate}
        error={(error as any)?.message}
        renderItem={({ item }: { item: Flight }) => (
          <FlightCard
            airline={item.airline_name}
            flightNumber={item.flight_number}
            belt={item.makeup_belt}
            flightClass={item.class}
            status={getStatus(item?.status ?? "OT")}
            onCardPress={() => openScanning(item)}
            time={item.flight_time}
          />
        )}
        isListLoading={isLoading}
        endReached
        getNext={() => {}}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  calendarStrip: { height: 150, paddingTop: 20, paddingBottom: 10 },
  day: {
    backgroundColor: "#A0BDFF",
    borderRadius: 20,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  selectedDay: {
    backgroundColor: "#002788",
    borderRadius: 20,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  dateContainer: {
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  iconLeft: { marginBottom: 130, marginLeft: 40 },
  iconRight: { marginBottom: 130, marginRight: 40 },
  iconContainer: { margin: 0, padding: 0, height: 0, width: 0 },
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
  originalFields: { paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    color: "#040404",
    backgroundColor: "white",
  },
});

export default StoreFlights;
