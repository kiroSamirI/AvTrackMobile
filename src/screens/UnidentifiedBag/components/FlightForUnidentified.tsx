import { useIsFocused } from "@react-navigation/native";
import { getStatus } from "@screens/Home/HomeScreen";
import { UnidentifiedBagsService } from "@services/Apis/unidentifiedBags";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import _ from "lodash";
import React, {
  FunctionComponent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { Flight } from "shared/@types/Flight";
import { useApiState } from "utils/hooks";
import { View, StyleSheet } from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { responsiveStyles } from "utils/responsiveness/responsive";
import Logger from "utils/Logger";

interface FlightForUnidentifiedProps {
  onFlightPress: (flight: Flight) => void;
  airlineId: string;
  airportId: string;
  date: Date | null;
  onFlightSelect?: (flight: Flight | null) => void; // New prop for selection callback
}

const FlightForUnidentified: FunctionComponent<FlightForUnidentifiedProps> = ({
  onFlightPress,
  airlineId,
  airportId,
  date,
  onFlightSelect,
}) => {
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [query, setQuery] = useState<string>("");
  const isFocused = useIsFocused();
  const [endReached, setEndReached] = useState<boolean>(false);
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>(null); // Track selected flight

  const getAirLineFlights = useCallback(
    async (pageNumber: number) => {
      return await UnidentifiedBagsService.getFlightsForUniditinfied({
        airlineId,
        airportId,
        query,
        page: pageNumber,
        date: date as Date,
      });
    },
    [query, page],
  );

  const {
    lazyApiCall: fetchFlightsLazy,
    resetApiCallState,
    state: { data: flights, isLoading: flightsLoading, error: flightsError },
  } = useApiState({
    apiCall: getAirLineFlights as any,
    isLazy: true,
  });

  useEffect(() => {
    _.isEmpty(flights) && fetchFlightsLazy(1);
  }, [isFocused]);

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("unidentifiedBag", { timeOutPage: page });

        getAirLineFlights(1);
        setResetPage(false);
      }, 300);
    }

    return () => {
      clearTimeout(timeOut);
    };
  }, [query]);

  useEffect(() => {
    if ((flights as any)?.data === null || (flights as any)?.data === undefined) {
      setEndReached(true);
    }
  }, [(flights as any)?.data]);

  // Handle flight selection - modified to prevent deselection
  const handleFlightSelect = (flight: Flight) => {
    // Always select the new flight, never deselect
    setSelectedFlightId(flight.pk);
    onFlightPress?.(flight);
    // Notify parent component about selection change
    if (onFlightSelect) {
      onFlightSelect(flight);
    }
  };

  // Render check mark icon
  const CheckMarkIcon = () => (
    <Icon
      name={"check"}
      type={IconType.Entypo}
      size={responsiveStyles.scaleSize(15)}
      color={"white"}
      // style={styles.inlineStyle1}
    />
  );

  // Render circle icon (empty)
  const CircleIcon = () => <></>;
  // const CircleIcon = () => <View style={styles.circleIcon}></View>;

  // Render flight item with select box
  const renderFlightItem = ({ item }: { item: Flight }) => {
    // Check if this specific flight is selected
    const isSelected = item.pk === selectedFlightId;

    return (
      <View style={styles.flightItemContainer}>
        {/* <TouchableOpacity
          style={[
            styles.selectBox,
            isSelected ? styles.selectBoxSelected : styles.selectBoxUnselected,
          ]}
          onPress={() => handleFlightSelect(item)}
          disabled={isSelected} // Disable the button if it's already selected
        >
          {isSelected ? <CheckMarkIcon /> : <CircleIcon />}
        </TouchableOpacity> */}

        <View style={[styles.flightCardContainer]}>
          <FlightCard
            airline={item.airline_name}
            flightNumber={item.flight_number}
            belt={item.makeup_belt}
            flightClass={item.class}
            status={getStatus(item?.status ?? "OT")}
            onCardPress={() => {
              onFlightPress?.(item);
              handleFlightSelect(item);
            }}
            customStyle={
              isSelected
                ? { borderColor: "#002788", borderWidth: 2, borderRadius: 10 }
                : {}
            }
            time={item.flight_time}
          />
        </View>
      </View>
    );
  };

  return (
    <>
      {/* <SearchBar
        data={[]}
        filterKey="flightNumber"
        onFilterSuccess={() => {}}
        customStyle={{ margin: 20 }}
        onCustomFilter={(text: string) => {
          setQuery(text);
        }}
      /> */}
      <FlatListWithPagination
        list={((flights as any)?.data ?? []) as Flight[]}
        isListLoading={flightsLoading}
        resetPage={resetPage}
        renderItem={renderFlightItem}
        key={"Flight-For-Unidentified-list"}
        getNext={fetchFlightsLazy}
        endReached={endReached}
        error={flightsError}
      />
    </>
  );
};

const styles = StyleSheet.create({
  flightItemContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectBox: {
    width: 26,
    height: 26,
    borderRadius: 20,
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  selectBoxSelected: {
    // opacity: 1, // Ensure full opacity for selected state
  },
  selectBoxUnselected: {
    // borderWidth: 2,
    // width: 26,
    // borderRadius: 20,
    // backgroundColor: "#FFFFFF",
    // borderColor: "#002788",
  },
  flightCardContainer: {
    flex: 1,
  },
  // CSS-only checkmark icon
  checkMarkIcon: {
    width: 16,
    height: 16,
    position: "relative",
  },
  checkMarkStem: {
    position: "absolute",
    width: 3,
    height: 9,
    backgroundColor: "#FFFFFF",
    left: 4,
    top: 0,
    transform: [{ rotate: "45deg" }],
  },
  checkMarkKick: {
    position: "absolute",
    width: 3,
    height: 5,
    backgroundColor: "#FFFFFF",
    left: 0,
    top: 6,
    transform: [{ rotate: "-45deg" }],
  },
  // Empty circle for unselected state
  circleIcon: {
    width: 12,
    height: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#002788",
  },
});

export default FlightForUnidentified;
