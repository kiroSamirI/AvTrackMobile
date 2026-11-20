import { useNavigation, useRoute } from "@react-navigation/native";
import { getStatus } from "@screens/Home/HomeScreen";
import { FlightsService } from "@services/Apis/flights";
import { LostRequestService } from "@services/Apis/lostRequests";
import { StoreService } from "@services/Apis/store";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import StateModal from "@shared-components/StateModal/StateModal";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { SCREENS } from "@shared-constants";
import { lotties } from "@theme/themes";
import { AxiosError } from "axios";
import LottieView from "lottie-react-native";
import { BagNotExistedBeforeScreenRouteProp } from "navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Modal, StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { Airline as AirlineType } from "shared/@types/Airline";
import { Flight } from "shared/@types/Flight";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { storage } from "utils/Storage/Storage";
import { RootState } from "utils/store";
import ReactNativeCalendarStrip from "react-native-calendar-strip";
import Button from "@shared-components/Button";
import { Calendar } from "react-native-calendars";
import FormInput from "@shared-components/FormInput";
import { useForm } from "react-hook-form";
import Logger from "utils/Logger";

const CalendarStrip = ReactNativeCalendarStrip as any;

// export const Airline = ({ airline }: { airline?: AirlineType }) => {
//   return (
//     <View style={styles.section}>
//       <Text style={styles.sectionTitle}>Airline</Text>
//       <View style={styles.card}>
//         <View style={styles.airlineInfo}>
//           <View style={styles.airlineDetails}>
//             <Text style={styles.airlineName}>{airline?.name}</Text>
//             <View style={styles.airlineStats}>
//               <View>
//                 <Text style={styles.flightsCount}>
//                   {airline?.three_digit_code}
//                 </Text>
//                 <Text style={styles.flightsLabel}>Flights today</Text>
//               </View>
//             </View>
//           </View>
//         </View>
//       </View>
//     </View>
//   );
// };

export const Airline = ({ airline }: { airline?: AirlineType }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {`Airline ${airline?.airline_name}`}{" "}
      </Text>
      {/* <View style={styles.card}>
        <View style={styles.airlineInfo}>
          <View style={styles.airlineDetails}>
            <Text style={styles.airlineName}>{airline?.name}</Text>
            <View style={styles.airlineStats}>
              <View>
                <Text style={styles.flightsCount}>
                  {airline?.three_digit_code}
                </Text>
                <Text style={styles.flightsLabel}>Flights today</Text>
              </View>
            </View>
          </View>
        </View>
      </View> */}
    </View>
  );
};
interface AssignNotExistedBagsProps {}

const AssignNotExistedBags: React.FC<AssignNotExistedBagsProps> = () => {
  const route = useRoute<BagNotExistedBeforeScreenRouteProp>();
  const navigation = useNavigation();
  const isMisrouted = route.params?.extraProps?.isMisrouted ?? false;
  const textRef = useRef(null);
  const { control, handleSubmit, reset, getValues } = useForm();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isCalendarVisible, setCalendarVisible] = useState(false);
  const { userInfo } = useSelector((state: RootState) => state.userInfo);

  const getAirLineFlights = useCallback(async (date?: Date) => {
    return await FlightsService.getAirLineFlights({
      airlineId: route.params.airlineId,
      date: date,
    });
  }, []);

  const assignNotExistedBagAsRush = useCallback(async (flightId?: string) => {
    Logger.debug("AssignNotExistedBags", getValues("originalAirline"), getValues("originalAirport"));
    const result = await LostRequestService.assignNotExistedBagAsRush({
      bagTagNo: route.params?.extraProps?.bagTagNo,
      lostRequestId: route.params?.extraProps?.lostRequestId,
      flightId,
      isMisrouted: route.params?.extraProps?.isMisrouted,
      airportId: route.params?.extraProps?.airportId,
      originalAirline: getValues("originalAirline"),
      originalFlight: getValues("originalFlight"),
    });
    onFinish();
    return result;
  }, []);

  const addNotExistedBagToSection = useCallback(async (flightId?: string) => {
    const result = await StoreService.addNotExistedBagToSection({
      bagTagNo: route.params?.extraProps?.bagTagNo,
      areaId: route.params?.extraProps?.areaId,
      flightId,
    });
    onFinish();
    return result;
  }, []);

  const {
    lazyApiCall: fetchAirlineFlightsLazy,
    resetApiCallState,
    state: {
      data: airlineFlights,
      isLoading: airlineFlightsLoading,
      error: airlineFlightsError,
    },
  } = useApiState({
    apiCall: getAirLineFlights,
    isLazy: true,
  });

  const {
    lazyApiCall: _assignNotExistedBagAsRush,
    state: {
      data: assignNotExistedBagAsRushData,
      isLoading: assignNotExistedBagAsRushLoading,
      error: assignNotExistedBagAsRushError,
    },
  } = useApiState({
    apiCall: assignNotExistedBagAsRush,
    isLazy: true,
  });

  const {
    lazyApiCall: _addNotExistedBagToSection,
    state: {
      data: addNotExistedBagToSectionData,
      isLoading: addNotExistedBagToSectionLoading,
      error: addNotExistedBagToSectionError,
    },
  } = useApiState({
    apiCall: addNotExistedBagToSection,
    isLazy: true,
  });

  useEffect(() => {
    fetchAirlineFlightsLazy(selectedDate);
    () => {
      reset({ originalAirline: "", originalAirport: "" });
    };
  }, []);

  const {
    state: { data: airline, isLoading: airlineLoading, error: airlineError },
  } = useApiState({
    apiCall: async () =>
      await FlightsService.getAirline({
        airlineId: route.params.airlineId,
      }),
  });

  const onClose = () => {
    const scanSkipped = storage.getBoolean("scanSkipped");
    const isStore =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "store") || false;

    const isBelt =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "belt") || false;
    Logger.debug("AssignNotExistedBags", { isStore }, { isBelt }, { userInfo });
    let screenName = "";
    if (scanSkipped) {
      screenName = SCREENS.RUSHHOME;
    } else if (isStore) {
      screenName = SCREENS.STORAGEHOME;
    } else if (isBelt) {
      screenName = SCREENS.BELTHOME;
    } else {
      screenName = SCREENS.RUSHHOME;
    }

    navigation.reset({
      index: 0,
      routes: [{ name: screenName as never }],
    });
  };

  const onFinish = () => {
    const scanSkipped = storage.getBoolean("scanSkipped");

    const isStore =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "store") || false;

    const isBelt =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "belt") || false;

    let screenName = "";
    if (scanSkipped) {
      screenName = SCREENS.RUSHHOME;
    } else if (isStore) {
      screenName = SCREENS.STORAGEHOME;
    } else if (isBelt) {
      screenName = SCREENS.BELTHOME;
    } else {
      screenName = SCREENS.RUSHHOME;
    }
    if (route?.params?.withPopTwo) {
      route?.params?.showToast?.(
        true,
        (localStrings as any).bagAssignedSuccessfully,
      );
      (navigation as any).pop(2);
    } else {
      route?.params?.showToast?.(
        true,
        (localStrings as any).bagAssignedSuccessfully,
      );
      navigation.goBack();
    }
  };

  const onFlightPress = async (item: Flight) => {
    if (route?.params?.destination == "store") {
      try {
        const result = await _addNotExistedBagToSection(item?.pk);
        return result;
      } catch {}
    } else {
      try {
        const result = await _assignNotExistedBagAsRush(item?.pk);
        return result;
      } catch {}
    }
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

  const getErrorProps = ():
    | Error
    | (Partial<AxiosError> & {
        title?: string;
        subTitle?: string;
        primaryButtonProps?: { title: string; onPress: () => void };
        secondaryButtonProps?: { title: string; onPress: () => void };
        error?: Error | AxiosError | null;
      }) => {
    return {
      title: localStrings.error,
      subTitle:
        (assignNotExistedBagAsRushError as any)?.data?.message ||
        (addNotExistedBagToSectionError as any)?.data?.message ||
        localStrings.anUnexpectedError,
      primaryButtonProps: {
        onPress: () => {
          Logger.debug("AssignNotExistedBags", "Error modal primary button pressed");
        },
        title: localStrings.errorPrimaryButton!,
      },
      error:
        (addNotExistedBagToSectionError as any)?.data ||
        (assignNotExistedBagAsRushError as any)?.data,
      message:
        (addNotExistedBagToSectionError as any)?.data ||
        (assignNotExistedBagAsRushError as any)?.data ||
        localStrings.anUnexpectedError,
    };
  };
  const getDateMonthsBefore = (inputDateStr: Date) => {
    // Convert input string to Date object
    // const inputDate = new Date(inputDateStr);
    // const today = new Date();

    // // Check if the input date is in the future
    // if (inputDate > today) {
    //     return false;
    // }

    // // Calculate the date one month before today
    // const oneMonthAgo = new Date(today);
    // oneMonthAgo.setMonth(today.getMonth() - 1);

    // // Handle edge cases where the month has fewer days
    // if (oneMonthAgo.getMonth() === today.getMonth()) {
    //     oneMonthAgo.setDate(0); // Set to the last day of the previous month
    // }

    // // Check if the input date is within the last month
    // return inputDate >= oneMonthAgo && inputDate <= today;
    // Parse the input date string into a Date object
    const inputDate = new Date(inputDateStr);
    const today = new Date();

    // Check if the input date is in the future
    if (inputDate > today) {
      return false;
    }

    // Calculate the date one month before today
    const oneMonthAgo = new Date(today);
    oneMonthAgo.setMonth(today.getMonth() - 1);

    // Handle edge cases where the month has fewer days
    if (oneMonthAgo.getMonth() === today.getMonth()) {
      oneMonthAgo.setDate(0); // Set to the last day of the previous month
    }

    // Check if the input date is exactly one month before today
    if (
      inputDate.getDate() === today.getDate() &&
      inputDate.getMonth() === oneMonthAgo.getMonth() &&
      inputDate.getFullYear() === oneMonthAgo.getFullYear()
    ) {
      return true;
    }

    // Check if the input date is within the last month
    return inputDate >= oneMonthAgo && inputDate <= today;
  };

  const handleDateSelected = (date: Date) => {
    // setSelectedDate(new Date(date));
    const currentMonth = new Date().getMonth();
    const selectedMonth = new Date(date).getMonth();
    if (getDateMonthsBefore(date)) {
      resetApiCallState();
      setSelectedDate(new Date(date));
      fetchAirlineFlightsLazy(new Date(date));
    } else {
      Alert.alert(
        localStrings.invalidDate || "",
        localStrings.alertDescription || "",
      );
    }
  };

  const handleHeaderSelected = () => {
    setCalendarVisible(true);
  };

  const handleDayPress = (day: { dateString: string }) => {
    // setSelectedDate(new Date(day?.dateString));
    // const currentMonth = new Date().getMonth();
    // const selectedMonth = new Date(day?.dateString).getMonth();
    // if (currentMonth === selectedMonth) {
    //   resetApiCallState();
    //   setSelectedDate(new Date(day?.dateString));
    //   fetchAirlineFlightsLazy(new Date(date));

    //   setCalendarVisible(false);
    // } else {
    //   Alert.alert(localStrings.invalidDate, localStrings.alertDescription);
    // }
    const { month: currentMonth, day: referenceDay } = getDateMonthsBefore(
      1 as any,
    ) as any;
    const selectedMonth = new Date(day?.dateString).getMonth();
    const selectedDay = new Date(day?.dateString).getDate();

    if (getDateMonthsBefore(new Date(day?.dateString))) {
      // Allow only if selected day is >= reference day
      resetApiCallState();
      setSelectedDate(new Date(day?.dateString));
      fetchAirlineFlightsLazy(new Date(day?.dateString));
    } else {
      Alert.alert(
        localStrings.invalidDate || "",
        localStrings.alertDescription || "",
      );
    }
  };
  return (
    <>
      {airlineLoading ? (
        <Screen
          title={" "}
          titleProps={styles.sectionTitle}
          withClose
          whiteBackground
          withBack={true}
          onBack={() => {
            navigation.goBack();
          }}
          onClose={onClose}
        >
          <View
            style={styles.inlineStyle1}
          >
            <LottieView
              source={lotties.loading}
              loop={true}
              style={styles.inlineStyle2}
              autoPlay={true}
              progress={1}
            />
          </View>
        </Screen>
      ) : (
        <Screen
          title={`Airline ${airline?.name}`}
          titleProps={styles.sectionTitle}
          withClose
          whiteBackground
          withBack={true}
          onBack={() => {
            navigation.goBack();
          }}
          onClose={onClose}
        >
          {isMisrouted ? (
            <>
              <FormInput
                containerStyle={{ marginTop: 20 }}
                control={control}
                title={localStrings.originalAirline}
                name={"originalAirline"}
                placeholder={localStrings.originalAirline}
                returnKeyType="next"
                onSubmitEditing={() => (textRef.current as any)?.focus?.()}
                rules={{
                  required: {
                    value: true,
                    message: "empty original airline",
                  },
                }}
              />
              {/* <Text style={styles.airlineName}>
                {localStrings.originalFlight}
              </Text> */}
              <FormInput
                containerStyle={{ marginTop: 20 }}
                control={control}
                title={localStrings.originalFlight}
                name={"originalFlight"}
                placeholder={localStrings.originalFlight}
                returnKeyType="next"
                onSubmitEditing={() => (textRef.current as any)?.focus?.()}
                rules={{
                  required: {
                    value: true,
                    message: "empty original airport",
                  },
                }}
              />
            </>
          ) : (
            <></>
          )}
          <Text style={styles.airlineName}>
            {localStrings.subtitleassignNotexist}
          </Text>
          <CalendarStrip
            scrollable
            selectedDate={selectedDate}
            onDateSelected={handleDateSelected as any}
            onHeaderSelected={handleHeaderSelected}
            style={styles.inlineStyle3}
            calendarColor={"white"}
            calendarHeaderStyle={{ color: "black" }}
            innerStyle={{ flex: 1 }}
            calendarHeaderContainerStyle={{ marginBottom: 10 }}
            markedDatesStyle={{ backgroundColor: "red" }}
            dayContainerStyle={{
              backgroundColor: "#A0BDFF",
              borderRadius: 20, // Remove borderRadius for rectangular shape
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
            }}
            highlightDateContainerStyle={{
              backgroundColor: "#002788",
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
            list={((airlineFlights as any)?.data || []) as Flight[]}
            error={(airlineError?.message || airlineFlightsError?.message) as any}
            renderItem={({ item }: { item: Flight }) => (
              <FlightCard
                airline={item.airline_name}
                flightNumber={item.flight_number}
                belt={item.makeup_belt}
                flightClass={item.class}
                status={getStatus(item?.status ?? "OT")}
                onCardPress={() => onFlightPress(item)}
                time={item.flight_time}
              />
            )}
            isListLoading={airlineLoading || airlineFlightsLoading}
            endReached={false}
            getNext={() => {}}
          />
          <StateModal
            // onSuccess={onClose}
            data={
              addNotExistedBagToSectionData || assignNotExistedBagAsRushData
            }
            isLoading={
              addNotExistedBagToSectionLoading ||
              assignNotExistedBagAsRushLoading
            }
            error={getErrorProps()}
          />
        </Screen>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  section: {
    // marginBottom: 24,
    // marginHorizontal: 10,
    // marginTop: -40,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 24,
    // fontWeight: "bold",
    color: "#111827",
    // marginBottom: 16,
  },

  airlineName: {
    fontSize: 16,
    fontWeight: "bold",
    margin: 20,
    color: "#111827",
  },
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
  // card: {
  //   backgroundColor: "white",
  //   borderRadius: 12,
  //   padding: 16,
  //   shadowColor: "#000",
  //   shadowOffset: { width: 0, height: 1 },
  //   shadowOpacity: 0.2,
  //   shadowRadius: 3,
  //   elevation: 3,
  // },
  // airlineInfo: {
  //   flexDirection: "row",
  //   alignItems: "center",
  // },
  // airlineDetails: {
  //   flex: 1,
  // },
  // airlineStats: {
  //   flexDirection: "row",
  //   justifyContent: "space-between",
  //   marginTop: 8,
  // },
  // flightsCount: {
  //   fontSize: 14,
  //   fontWeight: "500",
  //   color: "#111827",
  //   textAlign: "right",
  // },
  // flightsLabel: {
  //   fontSize: 12,
  //   color: "#6b7280",
  //   textAlign: "right",
  // },

  inlineStyle1: { justifyContent: "center", alignItems: "center", marginTop: 150, },
  inlineStyle2: { width: 70, height: 70 },
  inlineStyle3: { height: 150, paddingTop: 20, paddingBottom: 10, },
});

export default AssignNotExistedBags;
