/* eslint-disable camelcase */
import React, { FC, useCallback, useEffect, useRef, useState } from "react";
import fonts from "@fonts";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import HistoryCard from "@screens/History/components/HistoryCardItem";
import { FlightsService } from "@services/Apis/flights";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import _ from "lodash";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import Modal from "react-native-modal";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { IconButton } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { Bag } from "shared/@types/Flight";
import { BagResult } from "shared/@types/FlightsBagsSearch";
import { LostRequestsApiResponse } from "shared/@types/LostRequest";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { userBeltHistoryAction } from "utils/store/actions/search";
import { clearBeltUserHistory } from "utils/store/slices/beltHistory";
import { clearSearchResultData } from "utils/store/slices/search";
import { localStrings } from "shared/localization";
import Logger from "utils/Logger";

interface UserHistoryScreenProps {}

function isBag(obj: any): obj is BagResult {
  return "bag_tag_no" in obj && "flight" in obj && "bag_tag_url" in obj;
}

function isLostRequest(obj: any): obj is BagResult {
  return "flights_name" in obj && "belt" in obj;
}

const UserUnLoadedOrLeftBehindHistory: FC<UserHistoryScreenProps> = () => {
  const [queryHistory, setQueryHistory] = useState<string>("");
  const [resetPageHistory, setResetPageHistory] = useState<boolean>(false);
  const [page, setPageHistory] = useState<number>(1);
  const searchRef = useRef<Pick<TextInput, "focus" | "blur">>(null);
  const navigation = useNavigation<any>();
  const [bags, setBags] = useState<BagResult[] | []>([]);
  const [query, setQuery] = useState<string>("");
  const [selectedFlight, setSelectedFlight] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [endReached, setEndReached] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const {
    result: { endReached: endReachedHistory, error, isLoading, list },
  } = useSelector((state: RootState) => state.userBeltHistory);

  const getFlightsAndLostRequests = useCallback(
    (pageNumber: number) => {
      setPageHistory(pageNumber);
      dispatch(
        userBeltHistoryAction({
          page: pageNumber,
          query: queryHistory,
          type: "LOSTREQUEST, BAGS",
        }),
      );
    },
    [dispatch, queryHistory, page],
  );
  useEffect(() => {
    let timeOut: number;
    if (queryHistory && queryHistory !== "") {
      dispatch(clearBeltUserHistory());
      setResetPageHistory(true);
      setPageHistory(1);
      timeOut = setTimeout(() => {
        dispatch(
          userBeltHistoryAction({
            page: 1,
            query: queryHistory,
            type: "LOSTREQUEST, BAGS",
          }),
        );
        setResetPageHistory(false);
      }, 1000);
    }

    return () => {
      clearTimeout(timeOut);
      dispatch(clearBeltUserHistory());
    };
  }, [queryHistory]);

  const fetchFlightBags = useCallback(
    async (pageNumber?: number, flightId?: string) => {
      if (selectedFlight !== "") {
        return await FlightsService.getFlightBags({
          flight_id: flightId || selectedFlight,
          page: pageNumber || 1,
          bag_tag_no: query,
        });
      }
      return null as any;
    },
    [selectedFlight, query],
  );
  function filterDuplicates(list: any[]) {
    const seenPks = new Set();
    const filteredList = list.filter((bag: any) => {
      if (seenPks.has(bag.pk)) {
        return false;
      } else {
        seenPks.add(bag.pk);
        return true;
      }
    });

    return filteredList;
  }
  const {
    state: { data: bagsData, isLoading: bagsLoading, error: bagsError },
    lazyApiCall: getFlightBags,
  } = useApiState<any, any, number>({
    apiCall: fetchFlightBags,
    isLazy: true,
  });

  useEffect(() => {
    if (bagsData) {
      setBags(filterDuplicates([...bags, ...bagsData]));
    }
    if (bagsData === null) {
      Logger.debug("userUnLoadedOrLeftBehindHistory", {
        insideTheEndReachecIF: bagsData,
      });
      setEndReached(true);
    }
  }, [bagsData]);

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      setBags([]);
      setResetPage(true);
      timeOut = setTimeout(() => {
        getFlightBags(1);
        setResetPage(false);
      }, 200);
    }

    return () => clearTimeout(timeOut);
  }, [query]);

  useFocusEffect(
    React.useCallback(() => {
      _.isEmpty(list) &&
        dispatch(
          userBeltHistoryAction({
            page: 1,
            query: queryHistory,
            type: "LOSTREQUEST, BAGS",
          }),
        );
      //while leaveing the screen the empty state is appearing so we need to handle it
      return () => {
        dispatch(clearBeltUserHistory());
        dispatch(clearSearchResultData());
      };
    }, []),
  );

  // useEffect(() => {
  //   return () => {

  //   };
  // }, []);

  return (
    <Screen
      withGradient={false}
      headerLeftSideComponent={<AVLogo style={styles.headerLogo} />}
      headerRightSideComponent={<LogoutButton />}
    >
      <View style={styles.searchContainer}>
        <SearchBar
          customStyle={styles.historySearchBar}
          ref={searchRef}
          data={[]}
          onFilterSuccess={() => {}}
          filterKey=""
          onCustomFilter={(text) => {
            setQueryHistory(text);
            Logger.debug("userUnLoadedOrLeftBehindHistory", { text });
          }}
        />
      </View>
      <View style={styles.historyListContainer}>
        <FlatListWithPagination
          list={list}
          error={error}
          resetPage={resetPageHistory}
          getNext={getFlightsAndLostRequests}
          endReached={endReachedHistory}
          renderItem={({ item }: { item: LostRequestsApiResponse | Bag }) => {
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
                    });
                  }}
                  customStyle={styles.historyFlightCard}
                />
              );
            }

            if (isLostRequest(item)) {
              return (
                <HistoryCard
                  flightNo={(item as any)?.flights_name || ""}
                  airline={item.flight?.airline_name}
                  status={item?.bag_tag_no}
                  LostRequestNumber={item?.pk}
                  createdAt={item?.created_at}
                  onCardPress={() => {
                    navigation.navigate("LostRequestDetails", {
                      lostRequest: item,
                    });
                  }}
                />
              );
            }
            return null;
          }}
          isListLoading={isLoading}
          emptyStateTitle={localStrings.emptystate}
        />
      </View>
      <Modal
        isVisible={isVisible}
        // onModalClose={() => {
        //   setBags([]);
        //   // setSelectedFlight("");
        //   setEndReached(false);
        // }}
        // ref={bottomSheetRef}
        hideModalContentWhileAnimating={true}
        style={styles.bagsModal}
      >
        <IconButton
          size={responsiveStyles.scaleSize(24)}
          icon={"close"}
          onPress={() => {
            setBags([]);
            setIsVisible(false);
          }}
          style={styles.closeButton}
        />
        <View style={styles.modalContent}>
          <SearchBar
            data={[]}
            filterKey="flightNumber"
            onFilterSuccess={() => {}}
            customStyle={styles.modalSearchBar}
            onCustomFilter={(text: string) => {
              setQuery(text);
            }}
          />
          <FlatListWithPagination
            list={bags}
            resetPage={resetPage}
            customStyle={styles.modalBagsList}
            renderItem={({ item }: { item: BagResult }) => (
              <View>
                <TouchableOpacity
                  onPress={() => {
                    Logger.debug(
                      "userUnLoadedOrLeftBehindHistory",
                      "Navigating to bag details",
                    );
                    navigation.push("BagDetails", {
                      bag: item,
                      submitBtnStatus: "UNLOADED",
                    });
                  }}
                  style={styles.bagCard}
                >
                  <View style={styles.bagCardHeader}>
                    <View style={styles.bagTagRow}>
                      <Icon
                        type={IconType.Feather}
                        name="check"
                        size={24}
                        color="#34C402"
                      />
                      <TextWrapper
                        style={styles.bagTagLabel}
                        color="#7D7D7D"
                        fontFamily={fonts.poppins.regular}
                      >
                        {localStrings.bagTag}
                      </TextWrapper>
                    </View>
                    <TextWrapper
                      style={styles.bagTagValue}
                      fontFamily={fonts.poppins.medium}
                      color="#040404"
                    >
                      {`#${item.bag_tag_no}`}
                    </TextWrapper>
                  </View>
                  <View style={styles.bagCardFooter}></View>
                </TouchableOpacity>
              </View>
            )}
            isListLoading={bagsLoading}
            endReached={endReached}
            getNext={getFlightBags}
            error={bagsError}
          />
        </View>
      </Modal>
    </Screen>
  );
};

export default UserUnLoadedOrLeftBehindHistory;

const styles = StyleSheet.create({
  headerLogo: {
    width: responsiveStyles.width(24),
    resizeMode: "contain",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
  },
  historySearchBar: {
    flex: 1,
  },
  historyListContainer: {
    marginTop: 16,
    paddingBottom: 100,
  },
  historyFlightCard: {},
  bagsModal: {
    backgroundColor: "white",
    height: "100%",
    width: "100%",
    marginTop: "70%",
    borderRadius: 10,
    marginHorizontal: 0,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    justifyContent: "center",
    paddingHorizontal: 10,
    position: "absolute",
  },
  closeButton: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  modalContent: {
    flex: 1,
  },
  modalSearchBar: {
    marginBottom: 10,
  },
  modalBagsList: {
    marginHorizontal: 0,
  },
  bagCard: {
    padding: 20,
    borderColor: "#C7C7C7",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
  },
  bagCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bagTagRow: {
    flexDirection: "row",
  },
  bagTagLabel: {
    fontSize: 16,
    marginHorizontal: 5,
  },
  bagTagValue: {
    fontSize: 16,
  },
  bagCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
