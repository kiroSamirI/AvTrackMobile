import { useNavigation, useRoute } from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import { getStatus } from "@screens/Home/HomeScreen";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import { IBottomSheetRef } from "@shared-components/BottomSheet/BottomSheet";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard, { State } from "@shared-components/FlightCard/FlightCard";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import { SCREENS } from "@shared-constants";

import { FlightsBagsSearchScreenRouteProp } from "navigation";
import React, { FC, useCallback, useEffect, useRef, useState } from "react";
import { TextInput, TouchableOpacity, View, StyleSheet } from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { Flight } from "shared/@types/Flight";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { flightsBagsSearch } from "utils/store/actions/search";
import { clearSearchResultData } from "utils/store/slices/search";
import userInfo from "utils/store/slices/userInfo";
import Logger from "utils/Logger";

interface FlightsBagsSearchProps {}

function isFlight(obj: any): obj is Flight {
  return "is_finished" in obj && "flight_number" in obj;
}

function isBag(obj: any): obj is BagResult {
  return "bag_tag_no" in obj && "flight" in obj;
}

const FlightsBagsSearch: FC<FlightsBagsSearchProps> = () => {
  const [query, setQuery] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const searchRef = useRef<Pick<TextInput, "focus" | "blur">>(null);
  const route = useRoute<FlightsBagsSearchScreenRouteProp>();
  const navigation = useNavigation<any>();
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const bottomSheetRef = useRef<IBottomSheetRef | null>(null);

  const {
    result: { endReached, error, isLoading, list },
  } = useSelector((state: RootState) => state.flightsBagsSearch);

  const {
    belt: { userBelt },
  } = useSelector((state: RootState) => state.belt);

  const searchOnFlightsAndBags = useCallback(
    (pageNumber: number) => {
      setPage(pageNumber);
      dispatch(
        flightsBagsSearch({
          page: pageNumber,
          belt: userBelt?.qr_for?.name ?? "",
          query,
        }),
      );
    },
    [dispatch, query, page],
  );

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      dispatch(clearSearchResultData());
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("FlightsBagsSearch", { timeOutPage: page });
        dispatch(
          flightsBagsSearch({
            page: 1,
            belt: userBelt?.qr_for?.name ?? "",
            query,
          }),
        );
        setResetPage(false);
      }, 1000);
    }

    return () => clearTimeout(timeOut);
  }, [query]);

  useEffect(() => {
    if (route.params.autoFocus) {
      searchRef.current?.focus();
    }
  }, [route]);

  useEffect(() => {
    return () => {
      dispatch(clearSearchResultData());
    };
  }, []);

  const onFlightPress = (item: Flight) => {
    navigation.navigate(SCREENS.FLIGHTDETAILS, {
      flightPk: item.pk,
    });
  };

  return (
    <Screen
      withGradient={false}
      headerLeftSideComponent={<AVLogo style={styles.logo} />}
      headerRightSideComponent={<LogoutButton />}
    >
      <View style={styles.row}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon
            size={24}
            style={styles.inlineStyle2}
            type={IconType.AntDesign}
            color="#4B4B4B"
            name="arrowleft"
          />
        </TouchableOpacity>
        <SearchBar
          customStyle={styles.searchBar}
          ref={searchRef}
          // default values for now
          data={[]}
          onFilterSuccess={() => {}}
          filterKey=""
          onCustomFilter={(text) => {
            setQuery(text);
            Logger.debug("FlightsBagsSearch", { text });
          }}
        />
      </View>
      <View style={styles.inlineStyle3}>
        <FlatListWithPagination
          list={list}
          error={error}
          resetPage={resetPage}
          getNext={searchOnFlightsAndBags}
          endReached={endReached}
          renderItem={({ item }: { item: BagResult | Flight }) => {
            if (isFlight(item)) {
              return (
                <FlightCard
                  belt={item.makeup_belt}
                  flightNumber={item.flight_number}
                  airline={item.airline_name}
                  status={getStatus((item?.status || "") as string)}
                  state={
                    (item?.bags?.length > 0
                      ? localStrings.inProgress
                      : localStrings.pending) as State | undefined
                  }
                  time={item.flight_time}
                  onCardPress={() => onFlightPress(item)}
                  onActionPress={() => {
                    // TODO: set selected flight when the card button is View scanned otherwise open the scanning flow
                    // setSelectedFlight(item.pk);
                    // getFlightBags(1);
                    bottomSheetRef.current?.expand();
                    navigation.navigate(SCREENS.SCANNING, {
                      type: "assignBags",
                      user_id: (userInfo as any)?.pk,
                      pk: item.pk,
                      beltName: userBelt?.qr_for?.name,
                      flight_date: item?.created_at,
                      status: item?.status || "",
                      withBack: true,
                    });
                  }}
                />
              );
            }

            if (isBag(item)) {
              return (
                <FlightCard
                  flightNumber={item?.flight?.flight_number}
                  airline={item?.flight?.airline_name}
                  status={item?.bag_tag_no}
                  bagNumber={item?.bag_tag_no}
                  bagCreationDate={item?.created_at}
                  onCardPress={() => {
                    navigation.navigate("BagDetails", {
                      bag: item,
                      submitBtnStatus: "RUSH",
                    });
                  }}
                />
              );
            }
            return null;
          }}
          isListLoading={isLoading}
          emptyStateTitle="Data Not Found"
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", marginHorizontal: 16 },
  logo: { width: responsiveStyles.width(24), resizeMode: "contain" },
  searchBar: { flex: 1 },
  inlineStyle2: { marginRight: 5 },
  inlineStyle3: { marginTop: 16, paddingBottom: 100 },
});

export default FlightsBagsSearch;
