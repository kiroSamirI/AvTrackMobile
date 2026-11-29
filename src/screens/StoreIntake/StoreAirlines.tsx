import { useNavigation, useRoute } from "@react-navigation/native";
import { AirlinesService } from "@services/Apis/airlines";
import AirlineCard from "@shared-components/AirlineCard/AirlineCard";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import { SCREENS } from "@shared-constants";
import _ from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { Airline } from "shared/@types/Airline";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";

const StoreAirlines = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { areaId, areaName, status, purpose, airportId, userId, beltName } =
    route.params ?? {};
  const [query, setQuery] = useState("");
  const [resetPage, setResetPage] = useState(false);
  const [endReached, setEndReached] = useState(false);

  const getAirlines = useCallback(
    async (pageNumber: number) =>
      AirlinesService.getAllAirlines({
        name: query,
        page: pageNumber,
      }),
    [query],
  );

  const {
    lazyApiCall: fetchAirlines,
    state: { data: airlines, isLoading, error },
  } = useApiState({ apiCall: getAirlines as any, isLazy: true });

  useEffect(() => {
    setResetPage(true);
    const timeout = setTimeout(() => {
      fetchAirlines(1);
      setResetPage(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    if (_.isNil((airlines as any)?.data)) {
      setEndReached(true);
    }
  }, [airlines]);

  return (
    <Screen
      withBack
      whiteBackground
      backButtonTitle={localStrings.airline}
      onBack={() => navigation.goBack()}
    >
      <SearchBar
        data={[]}
        filterKey="name"
        onFilterSuccess={() => {}}
        customStyle={{ margin: 16 }}
        onCustomFilter={(text: string) => setQuery(text)}
      />
      <FlatListWithPagination
        resetPage={resetPage}
        list={((airlines as any)?.data || []) as Airline[]}
        emptyStateTitle={localStrings.emptystate}
        error={(error as any)?.message}
        renderItem={({ item }: { item: Airline }) => (
          <AirlineCard
            airlineName={item.name}
            threeDigitCode={item.three_digit_code}
            iataCode={item.iata_code}
            onCardPress={() =>
              navigation.navigate(SCREENS.STOREFLIGHTS, {
                areaId,
                areaName,
                status,
                airlineId: item.pk,
                airlineName: item.name,
                purpose,
                airportId,
                userId,
                beltName,
              })
            }
          />
        )}
        isListLoading={isLoading}
        endReached={endReached}
        getNext={fetchAirlines}
      />
    </Screen>
  );
};

export default StoreAirlines;
