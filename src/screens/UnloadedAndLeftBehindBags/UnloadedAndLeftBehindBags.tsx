import fonts from "@fonts";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import { getStatus } from "@screens/Home/HomeScreen";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { SCREENS } from "@shared-constants";
import { RootStackParamList } from "navigation";
import React, { FC, useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { Flight } from "shared/@types/Flight";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { unloadedFlightsSearch } from "utils/store/actions/search";
import { clearUnloadedFlightsSearchResultData } from "utils/store/slices/search";

interface UnloadedAndLeftBehindBagsProps {}

const UnloadedAndLeftBehindBags: FC<UnloadedAndLeftBehindBagsProps> = () => {
  const route =
    useRoute<RouteProp<RootStackParamList, "Unloaded/LeftBehind">>();

  const [query, setQuery] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const navigation = useNavigation<any>();
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();

  const { endReached, error, isLoading, list } = useSelector(
    (state: RootState) => state.flightsBagsSearch.unloadedFlights,
  );

  const searchOnFlights = useCallback(
    (pageNumber: number) => {
      setPage(pageNumber);
      dispatch(
        unloadedFlightsSearch({
          page: pageNumber,
          query,
        }),
      );
    },
    [dispatch, query, page],
  );

  useEffect(() => {
    let timeOut: number;
    if (query || query.length === 0) {
      dispatch(clearUnloadedFlightsSearchResultData());
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        dispatch(
          unloadedFlightsSearch({
            page: 1,
            query,
          }),
        );
        setResetPage(false);
      }, 1000);
    }

    return () => clearTimeout(timeOut);
  }, [query]);

  useEffect(() => {
    searchOnFlights(1);

    return () => {
      dispatch(clearUnloadedFlightsSearchResultData());
    };
  }, [route.params?.type]);

  const onFlightPress = (item: Flight) => {
    // pass the flight id to the form screen
    navigation.navigate(SCREENS.ADDLEFTBEHINDORUNLOEDEDFORM, {
      flightId: item.pk,
      type: route.params?.type,
    });
  };

  // if unloaded show title for unloaded and leftBehind otherwise

  // will list the flights with search (query) - filter_key = unloaded - page

  // select a flight to open a form to add details about the user and the employee

  return (
    <Screen
      headerLeftSideComponent={
        <AVLogo
          style={styles.logo}
        />
      }
      headerRightSideComponent={<LogoutButton />}
    >
      <View style={styles.titleContainer}>
        <Text style={styles.title} fontFamily={fonts.poppins.semiBold}>
          {`${
            localStrings.titles?.[
              route.params?.type === "leftBehind" ? "leftBehind" : "unloaded"
            ]
          }`}
        </Text>
      </View>
      <View style={styles.searchContainer}>
        <SearchBar
          //   customStyle={{ flex: 1 }}
          // default values for now
          data={[]}
          onFilterSuccess={() => {}}
          filterKey=""
          onCustomFilter={(text) => {
            setQuery(text);
          }}
        />
      </View>
      <View style={styles.listContainer}>
        <FlatListWithPagination
          list={list}
          error={error}
          resetPage={resetPage}
          getNext={searchOnFlights}
          endReached={endReached}
          renderItem={({ item }: { item: Flight }) => {
            return (
              <FlightCard
                belt={item.makeup_belt}
                flightNumber={item.flight_number}
                airline={item.airline_name}
                status={getStatus(item?.status ?? "")}
                state={
                  item?.bags?.length > 0
                    ? (localStrings.inProgress as any)
                    : (localStrings.pending as any)
                }
                time={item.flight_time}
                onCardPress={() => onFlightPress(item)}
              />
            );
          }}
          isListLoading={isLoading}
          emptyStateTitle="Data Not Found"
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  logo: {
    width: responsiveStyles.width(24),
    resizeMode: "contain",
  },
  titleContainer: {
    marginHorizontal: 20,
  },
  title: {
    fontSize: 18,
  },
  searchContainer: {
    marginHorizontal: 20,
  },
  listContainer: {
    marginTop: 16,
    paddingBottom: 100,
  },
});

export default UnloadedAndLeftBehindBags;
