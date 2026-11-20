import { useNavigation, useRoute } from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import { FlightsBagsSearchScreenRouteProp } from "navigation";
import React, { FC, useCallback, useEffect, useRef, useState } from "react";
import { TextInput, TouchableOpacity, View, StyleSheet } from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { StoreBags } from "shared/@types/StoreBags";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { searchStoreBags } from "utils/store/actions/store";
import { clearStoreBagSearchData } from "utils/store/slices/store";
import Logger from "utils/Logger";

interface StorageSearchProps {}

const StorageSearch: FC<StorageSearchProps> = () => {
  const [query, setQuery] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const searchRef = useRef<Pick<TextInput, "focus" | "blur">>(null);
  const route = useRoute<FlightsBagsSearchScreenRouteProp>();
  const navigation = useNavigation<any>();
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();

  const {
    // : { endReached, error, isLoading, list },
    storageSearch: { endReached, error, isLoading, list },
  } = useSelector((state: RootState) => state.store);

  const searchOnStoreBags = useCallback(
    (pageNumber: number) => {
      setPage(pageNumber);
      dispatch(searchStoreBags({ page: pageNumber, query }));
    },
    [dispatch, query, page],
  );

  useEffect(() => {
    if (route.params.autoFocus) {
      searchRef.current?.focus();
    }
  }, [route]);

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      dispatch(clearStoreBagSearchData());
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("StorageSearch", { timeOutPage: page });
        dispatch(searchStoreBags({ page: 1, query }));
        setResetPage(false);
      }, 1000);
    }

    return () => clearTimeout(timeOut);
  }, [query]);

  useEffect(() => {
    return () => {
      dispatch(clearStoreBagSearchData());
    };
  }, []);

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
            Logger.debug("StorageSearch", { text });
          }}
        />
      </View>
      <View style={styles.inlineStyle3}>
        <FlatListWithPagination
          list={list}
          error={error}
          resetPage={resetPage}
          getNext={searchOnStoreBags}
          endReached={endReached}
          renderItem={({ item }: { item: StoreBags }) => {
            return (
              <FlightCard
                flightNumber={item.bag.flight.flight_number}
                airline={item.bag.flight.airline_name}
                status={item.bag.bag_tag_no}
                bagNumber={item.bag.bag_tag_no}
                bagCreationDate={item.bag.created_at}
                onCardPress={() => {
                  navigation.navigate("BagDetails", {
                    bag: item?.bag,
                    withDeliverBtn: true,
                  } as never);
                }}
              />
            );
          }}
          isListLoading={isLoading}
          emptyStateTitle={localStrings.emptystate}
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

export default StorageSearch;
