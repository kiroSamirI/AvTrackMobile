import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import { useNavigation, useRoute } from "@react-navigation/native";
import { StoreService } from "@services/Apis/store";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import _ from "lodash";
import React, { FC, useCallback, useEffect, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { StoreBags } from "shared/@types/StoreBags";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import Logger from "utils/Logger";

interface SectionDetailsProps {}

const SectionDetails: FC<SectionDetailsProps> = () => {
  const route = useRoute<any>();

  const [query, setQuery] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [bags, setBags] = useState<StoreBags[] | []>([]);

  const [page, setPage] = useState<number>(1);
  const [endReached, setEndReached] = useState<boolean>(false);

  //   const searchRef = useRef<Pick<TextInput, "focus" | "blur">>(null);
  const navigation = useNavigation<any>();
  const bottomSheetRef = React.useRef<BottomSheetModalMethods>(null);

  const fetchSectionBags = useCallback(
    async ({
      storeId,
      page,
      areaId,
      query,
    }: {
      storeId?: string;
      page: number;
      areaId?: string;
      query?: string;
    }) =>
      await StoreService.getStoreBags({
        storeId,
        page,
        areaId,
        query,
      }),
    [route.params?.sectionId, query],
  );

  const {
    lazyApiCall: fetchSectionBagsLazy,
    state: { data, isLoading, error },
  } = useApiState({ apiCall: fetchSectionBags as any, isLazy: true });

  // const {
  //   storeBags: { endReached, error, isLoading, list },
  // } = useSelector((state: RootState) => state.store);

  const searchOnBagInsideSection = useCallback(
    (pageNumber: number) => {
      setPage(pageNumber);

      fetchSectionBagsLazy({
        page: pageNumber,
        query,
        areaId: route.params?.sectionId,
      });
    },
    [route.params?.sectionId, query, page],
  );

  useEffect(() => {
    Logger.debug("SectionDetails", { data });
    if (data) {
      setBags([...bags, ...(((data as any[]) || []) as StoreBags[])]);
    }
    if (data === null || data === undefined) {
      setEndReached(true);
    }
  }, [data]);

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      setBags([]);
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("SectionDetails", { timeOutPage: page });

        fetchSectionBagsLazy({
          page: 1,
          query,
          areaId: route.params?.sectionId,
        });
        setResetPage(false);
      }, 1000);
    }

    return () => {
      clearTimeout(timeOut);
    };
  }, [query]);

  Logger.debug("SectionDetails", { searchQuery: query, endReached });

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
  useEffect(() => {
    _.isEmpty(bags) &&
      fetchSectionBagsLazy({ page: 1, query, areaId: route.params?.sectionId });
    bottomSheetRef.current?.present();
  }, []);

  Logger.debug("SectionDetails", { route });

  return (
    <Screen
      withBack
      onBack={() => navigation.goBack()}
      whiteBackground
      backButtonColor="black"
      backButtonTitle={localStrings.storage + route.params.sectionName}
    >
      <View style={styles.container}>
        <SearchBar
          data={[]}
          filterKey=""
          onCustomFilter={(text) => {
            text.length === 0 ? setQuery(" ") : setQuery(text);
            Logger.debug("SectionDetails", { text });
          }}
          onFilterSuccess={() => {}}
          customStyle={{ marginBottom: 10 }}
        />

        <FlatListWithPagination
          customStyle={{ marginHorizontal: 0, paddingBottom: 200 }}
          list={filterDuplicates(((data as any[]) || []) as any[])}
          error={error}
          resetPage={resetPage}
          endReached={endReached}
          renderItem={({ item }: { item: StoreBags }) =>
            item?.bag?.bag_tag_no ? (
              <FlightCard
                flightNumber={item.bag?.flight?.flight_number}
                airline={item.bag?.flight?.airline_name}
                status={item.bag.bag_tag_no}
                bagNumber={item.bag.bag_tag_no}
                bagCreationDate={item.bag.created_at}
                onCardPress={() => {
                  Logger.debug("SectionDetails", { item });
                  navigation.navigate("StoreBagDetails", {
                    bag: item?.bag,
                    submitBtnStatus: "DELIVERED",
                    storeBagId: item.pk,
                  } as never);
                }}
              />
            ) : (
              <></>
            )
          }
          isListLoading={isLoading}
          getNext={searchOnBagInsideSection}
          emptyMessage={localStrings.emptyMessage2}
        />
      </View>
      <TouchableOpacity
        style={styles.floatingButtonContainer}
        onPress={() => {
          navigation.replace("Scanning", {
            type: "addBagToSectionStore",
            sectionInfo: {
              sectionID: route.params?.sectionId,
              status: route.params?.status,
              sectionName: route.params.sectionName,
            },
          });
        }}
      >
        <Icon name="plus" color="white" type={IconType.AntDesign} size={25} />
      </TouchableOpacity>
    </Screen>
  );
};

export default SectionDetails;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
  },
  floatingButtonContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#002788",
    position: "absolute",
    bottom: "10%",
    right: "3%",
  },
});
