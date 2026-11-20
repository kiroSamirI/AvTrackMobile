/* eslint-disable camelcase */
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import React, {
  FunctionComponent,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { SCREENS } from "@shared-constants";
// import userInfo from "utils/store/slices/userInfo";
import { Flight } from "shared/@types/Flight";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import AirportCard from "@shared-components/AirportCard/AirportCard";
import { View, StyleSheet } from "react-native";
import { ThunkDispatch } from "redux-thunk";
import { AnyAction } from "@reduxjs/toolkit";
import _ from "lodash";
import { getAllAirports } from "utils/store/actions/airports";
import { clearAirportsInfo } from "utils/store/slices/airports";
import Logger from "utils/Logger";

interface MisroutedBagsProps {}

const MisroutedBags: FunctionComponent<MisroutedBagsProps> = () => {
  const userInfo = useSelector((state: RootState) => state?.userInfo.userInfo);
  const navigation = useNavigation<any>();

  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const [resetPage, setResetPage] = useState<boolean>(false);
  const isFocused = useIsFocused();

  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const { belt } = useSelector((state: RootState) => state?.belt);
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  const {
    airports: list,
    endReached: listEndReached,
    isLoading: listLoading,
    error: listError,
  } = useSelector((state: RootState) => state.airports);

  const fetchAirports = useCallback(
    (pageNumber: number) => {
      setPage(pageNumber);
      dispatch(getAllAirports({ page: pageNumber, query }));
    },
    [dispatch, query, page],
  );

  useEffect(() => {
    Logger.debug("MisroutedBags", {
      list,
      listEndReached,
      listLoading,
      listError,
    });
  }, [list, listEndReached, listLoading, listError]);

  useEffect(() => {
    let timeOut: number;
    if (query || query === "") {
      dispatch(clearAirportsInfo());
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("MisroutedBags", { timeOutPage: page });
        dispatch(getAllAirports({ page: 1, query })), setResetPage(false);
      }, 500);
    }

    return () => clearTimeout(timeOut);
  }, [query]);

  useEffect(() => {
    _.isEmpty(list) && fetchAirports(1);
    // return () => {
    //   dispatch(clearAirportsInfo());
    // };
  }, [isFocused]);

  const onFlightPress = useCallback((item: Flight) => {
    Logger.debug("MisroutedBags", "Flight selected:", item);
    navigation.navigate(SCREENS.SCANNING, {
      type: "LOSTBAGS",
      user_id: userInfo?.pk,
      airportId: item.pk,
      beltName: belt.userBelt?.qr_for?.name,
      flight_date: item?.created_at,
      status: item?.status || "",
      withBack: true,
      isMisrouted: true,
    });
  }, []);

  function filterDuplicates(list: any[]) {
    const seenPks = new Set();
    const filteredList = list?.filter((item) => {
      if (seenPks.has(item.pk)) {
        return false;
      } else {
        seenPks.add(item.pk);
        return true;
      }
    });
    return filteredList;
  }

  const handleRefresh = async () => {
    setIsRefreshing(true);
    dispatch(clearAirportsInfo());
    dispatch(getAllAirports({ page: 1, query: "" }));
    setIsRefreshing(false);
  };

  return (
    <Screen
      withGradient={false}
      headerLeftSideComponent={<AVLogo style={styles.logo} />}
      headerRightSideComponent={<LogoutButton />}
    >
      {/* TODO: Add Search Logic as generic as possible to be able to use it in other screens */}
      <View style={styles.inlineStyle1}>
        <SearchBar
          data={[]}
          filterKey=""
          onCustomFilter={(text) => {
            setQuery(text);
            Logger.debug("MisroutedBags", { text });
          }}
          onFilterSuccess={() => {}}
          customStyle={styles.searchBar}
        />
      </View>
      <FlatListWithPagination
        list={filterDuplicates(list)}
        isListLoading={listLoading}
        error={listError as any}
        resetPage={resetPage}
        // customStyle={{ paddingBottom: 20 , backgroundColor:'red'}}
        renderItem={({ item }) => (
          <AirportCard
            airportName={item?.name ?? ""}
            iataCode={item.iata_code}
            bagCreationDate={item.created_at}
            threeDigitCode={item.country}
            onCardPress={() => onFlightPress(item)}
          />
        )}
        key={"airports-list"}
        getNext={fetchAirports}
        endReached={listEndReached}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  inlineStyle1: { marginHorizontal: 20, marginBottom: 10 },
  logo: {
    width: responsiveStyles.width(24),
    resizeMode: "contain",
  },
  searchBar: {
    marginBottom: 10,
  },
});

export default MisroutedBags;
