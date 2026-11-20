import {
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { AirlinesService } from "@services/Apis/airlines";
// import { StoreService } from "@services/Apis/store";
import AirlineCard from "@shared-components/AirlineCard/AirlineCard";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import SearchBar from "@shared-components/SearchBar/SearchBar";
// import StateModal from "@shared-components/StateModal/StateModal";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { SCREENS } from "@shared-constants";
import { AxiosError } from "axios";
import _ from "lodash";
import { BagNotExistedBeforeScreenRouteProp } from "navigation";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSelector } from "react-redux";
import { Airline as AirlineType } from "shared/@types/Airline";
import useNotExistedBagsRedirection from "shared/Hooks/useNotExistedBagsRedirection";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { storage } from "utils/Storage/Storage";
import { RootState } from "utils/store";
import Logger from "utils/Logger";

export const Airline = ({ airline }: { airline?: AirlineType }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        {`Airline ${airline?.airline_name}`}{" "}
      </Text>
    </View>
  );
};
interface AssignNotExistedBagsProps {
  type: string;
}

const AssignNotExistedBags: React.FC<AssignNotExistedBagsProps> = () => {
  const route = useRoute<BagNotExistedBeforeScreenRouteProp>();
  const navigation = useNavigation();
  const [query, setQuery] = useState<string>("");
  const { userInfo } = useSelector((state: RootState) => state.userInfo);
  const [page, setPage] = useState<number>(1);
  const [resetPage, setResetPage] = useState<boolean>(false);
  const isFocused = useIsFocused();
  const [endReached, setEndReached] = useState<boolean>(false);
  const { redirect } = useNotExistedBagsRedirection({
    assignDestination: route?.params?.destination
      ?.toLocaleLowerCase()
      .includes("store")
      ? "store"
      : "rush",
  });
  const getAirlines = useCallback(
    async (pageNumber: number) => {
      setPage(pageNumber);
      return await AirlinesService.getAllAirlines({
        name: query,
        page: pageNumber,
      });
    },
    [query, page],
  );

  // const assignNotExistedBagAsRush = useCallback(async (flightId?: string) => {
  //   const result = await LostRequestService.assignNotExistedBagAsRush({
  //     bagTagNo: route.params?.extraProps?.bagTagNo,
  //     lostRequestId: route.params?.extraProps?.lostRequestId,
  //     flightId,
  //   });
  //   onFinish();
  //   return result;
  // }, []);

  // const addNotExistedBagToSection = useCallback(async (flightId?: string) => {
  //   const result = await StoreService.addNotExistedBagToSection({
  //     bagTagNo: route.params?.extraProps?.bagTagNo,
  //     areaId: route.params?.extraProps?.areaId,
  //     flightId,
  //   });
  //   onFinish();
  //   return result;
  // }, []);

  const {
    lazyApiCall: fetchAirlineSLazy,
    state: { data: airlines, isLoading: airlinesLoading, error: airlinesError },
  } = useApiState({
    apiCall: getAirlines as any,
    isLazy: true,
  });

  // const {
  //   lazyApiCall: _assignNotExistedBagAsRush,
  //   state: {
  //     data: assignNotExistedBagAsRushData,
  //     isLoading: assignNotExistedBagAsRushLoading,
  //     error: assignNotExistedBagAsRushError,
  //   },
  // } = useApiState({
  //   apiCall: assignNotExistedBagAsRush,
  //   isLazy: true,
  // });

  // const {
  //   lazyApiCall: _addNotExistedBagToSection,
  //   state: {
  //     data: addNotExistedBagToSectionData,
  //     isLoading: addNotExistedBagToSectionLoading,
  //     error: addNotExistedBagToSectionError,
  //   },
  // } = useApiState({
  //   apiCall: addNotExistedBagToSection,
  //   isLazy: true,
  // });

  useEffect(() => {
    _.isEmpty(airlines) && fetchAirlineSLazy(1);
  }, [isFocused]);

  // const {
  //   state: { data: airline, isLoading: airlineLoading, error: airlineError },
  // } = useApiState({
  //   apiCall: async () =>
  //     await FlightsService.getAirline({
  //       airlineId: route.params.airlineId,
  //     }),
  // });
  const onClose = () => {
    const scanSkipped = storage.getBoolean("scanSkipped");
    const isStore =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "store") || false;

    const isBelt =
      !!userInfo?.role?.find((r) => r.name.toLowerCase() === "belt") || false;
    Logger.debug("AssignNotExistedBagsAirline", { isStore }, { isBelt }, { userInfo });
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

  // const onFinish = () => {
  //   const isStore =
  //     !!userInfo?.role?.find((r) => r.name.toLowerCase() === "store") || false;

  //   const isBelt =
  //     !!userInfo?.role?.find((r) => r.name.toLowerCase() === "belt") || false;

  //   let screenName = "";

  //   if (isStore) {
  //     screenName = SCREENS.STORAGEHOME;
  //   } else if (isBelt) {
  //     screenName = SCREENS.BELTHOME;
  //   } else {
  //     screenName = SCREENS.RUSHHOME;
  //   }

  //   navigation.goBack();
  // };

  const onAirlinePress = async (item: AirlineType) => {
    if (route?.params?.destination == "store") {
      try {
        // const result = await _addNotExistedBagToSection(item?.pk);
        // return result;
        redirect({
          extraProps: route?.params?.extraProps,
          airlineId: item?.pk,
          // showToast: route?.params?.showToast,
          withPopTwo: true,
        });
      } catch {}
    } else {
      try {
        redirect({
          extraProps: route?.params?.extraProps,
          airlineId: item?.pk,
          withPopTwo: true,
        });
      } catch {}
    }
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
        (airlinesError as any)?.data?.message || localStrings.anUnexpectedError,
      primaryButtonProps: {
        onPress: () => {
          _.isEmpty(airlines) && fetchAirlineSLazy(1);
        },
        title: localStrings.errorPrimaryButton!,
      },
      error: (airlinesError as any)?.data || localStrings.anUnexpectedError,
      message: (airlinesError as any)?.data || localStrings.anUnexpectedError,
    };
  };

  // useEffect(() => {
  //   let timeOut: number;
  //   if (query && query !== "") {
  //     setResetPage(true);
  //     setPage(1);
  //     timeOut = setTimeout(() => {
  //       console.log({ timeOutPage: page });
  //       fetchAirlineSLazy(1);
  //       setResetPage(false);
  //     }, 200);
  //   }

  //   return () => clearTimeout(timeOut);
  // }, [query]);
  useEffect(() => {
    let timeOut: number;
    if (query || query === "") {
      // setBags([]);
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("AssignNotExistedBagsAirline", { timeOutPage: page });

        fetchAirlineSLazy(1);
        setResetPage(false);
      }, 300);
    }

    return () => {
      clearTimeout(timeOut);
    };
  }, [query]);

  useEffect(() => {
    if ((airlines as any)?.data === null || (airlines as any)?.data === undefined) {
      setEndReached(true);
    }
  }, [(airlines as any)?.data]);
  return (
    <Screen
      title={"Airlines"}
      titleProps={styles.sectionTitle}
      withClose
      whiteBackground
      withBack={true}
      onBack={() => {
        navigation.goBack();
      }}
      onClose={onClose}
    >
      <SearchBar
        data={[]}
        filterKey="flightNumber"
        onFilterSuccess={() => {}}
        customStyle={{ margin: 20 }}
        onCustomFilter={(text: string) => {
          setQuery(text);
        }}
      />
      {/* <Text style={styles.airlineName}>
              {localStrings.subtitleassignNotexist}
            </Text> */}
      <FlatListWithPagination
        resetPage={resetPage}
        list={((airlines as any)?.data || []) as any}
        // isRefreshing={airlinesLoading}
        emptyStateTitle={localStrings.emptystate}
        error={
          (airlinesError
            ? airlinesError?.message ?? localStrings.error
            : null) as any
        }
        renderItem={({ item }: { item: AirlineType }) => (
          <AirlineCard
            airlineName={item.name}
            threeDigitCode={item?.three_digit_code}
            iataCode={item.iata_code}
            onCardPress={() => onAirlinePress(item)}
          />
        )}
        isListLoading={airlinesLoading}
        endReached={endReached}
        getNext={fetchAirlineSLazy}
      />
      {/* <StateModal
          // onSuccess={onClose}
          data={addNotExistedBagToSectionData || assignNotExistedBagAsRushData}
          isLoading={
            addNotExistedBagToSectionLoading || assignNotExistedBagAsRushLoading
          }
          error={getErrorProps()}
        /> */}
    </Screen>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 24,

    color: "#111827",
  },

  airlineName: {
    fontSize: 16,
    margin: 20,
    color: "#111827",
  },
});

export default AssignNotExistedBags;
