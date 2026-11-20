import React, { useCallback, useEffect, useRef, useState } from "react";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import _ from "lodash";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import { View, StyleSheet } from "react-native";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { localStrings } from "shared/localization";
import { HistoryFilterStorageService } from "@services/Apis/history";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import Logger from "utils/Logger";

interface HistoryScreenProps {}

// Every bag this user handled: scanned by them (transaction history) or
// assigned through one of their lost requests. Served by `history?bags=1`.
const HistoryScreen: React.FC<HistoryScreenProps> = () => {
  const navigation = useNavigation<any>();
  const [bags, setBags] = useState<BagResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const [endReached, setEndReached] = useState<boolean>(false);
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");

  const fetchBags = useCallback(
    async (pageNumber: number) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await HistoryFilterStorageService.getUserBeltHistory({
          page: pageNumber,
          type: "BAGS",
          query,
        });
        const pageBags = (response?.bags || []) as unknown as BagResult[];
        if (_.isEmpty(pageBags)) {
          setEndReached(true);
        }
        setBags((prev) =>
          pageNumber === 1 ? pageBags : _.uniqBy([...prev, ...pageBags], "pk"),
        );
      } catch (err) {
        Logger.error("HistoryScreen", "fetchBags", err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    },
    [query],
  );

  const reload = useCallback(async () => {
    setEndReached(false);
    setResetPage(true);
    await fetchBags(1);
    setResetPage(false);
  }, [fetchBags]);

  // Reload when the search text settles (the focus effect covers the first load).
  const isFirstQuery = useRef(true);
  useEffect(() => {
    if (isFirstQuery.current) {
      isFirstQuery.current = false;
      return;
    }
    const timeOut = setTimeout(reload, 500);
    return () => clearTimeout(timeOut);
  }, [query]);

  // Refresh when coming back to the tab so newly handled bags show up.
  // Read `reload` through a ref so typing in search doesn't re-trigger this.
  const reloadRef = useRef(reload);
  reloadRef.current = reload;
  useFocusEffect(
    useCallback(() => {
      reloadRef.current();
    }, []),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await reload();
    setIsRefreshing(false);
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
      <View style={styles.searchContainer}>
        <SearchBar
          data={[]}
          filterKey=""
          onCustomFilter={(text) => setQuery(text)}
          onFilterSuccess={() => {}}
          customStyle={styles.searchBar}
        />
      </View>
      <FlatListWithPagination
        list={bags}
        isListLoading={isLoading}
        error={error}
        resetPage={resetPage}
        renderItem={({ item }: { item: BagResult }) => (
          <FlightCard
            flightNumber={item.flight?.flight_number}
            airline={item.flight?.airline_name}
            status={item.bag_tag_no}
            bagNumber={item.bag_tag_no}
            bagCreationDate={item.created_at}
            onCardPress={() => navigation.navigate("BagDetails", { bag: item })}
          />
        )}
        key={"user-bags-history-list"}
        getNext={fetchBags}
        endReached={endReached}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        emptyMessage={localStrings.emptyMessage}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  searchContainer: { marginHorizontal: 20, marginBottom: 10 },
  searchBar: { marginBottom: 10 },
});

export default HistoryScreen;
