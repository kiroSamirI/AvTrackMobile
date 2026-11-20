/* eslint-disable camelcase */
//import liraries
import fonts from "@fonts";
import { BottomSheetView, TouchableOpacity } from "@gorhom/bottom-sheet";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
// import BottomSheet from "@gorhom/bottom-sheet/lib/typescript/components/bottomSheet";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import IconButton from "@screens/IconButton";
import { IconButton as Icon } from "react-native-paper";
import {
  CreateLostApiResponse,
  LostRequestService,
} from "@services/Apis/lostRequests";
import Button from "@shared-components/Button";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import BottomSheetModal from "@shared-components/Modal";
import Report from "@shared-components/Report/Report";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import { Loading } from "@shared-components/StateModal/StateModal";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import _ from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { TouchableWithoutFeedback } from "react-native-gesture-handler";
import { useDispatch, useSelector } from "react-redux";
import { Bag } from "shared/@types/LostRequest";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { useApiState } from "utils/hooks";
import { RootState } from "utils/store";
import { getBagsByStatusORByID } from "utils/store/actions/bags";
import { clearBagsData } from "utils/store/slices/bags";
import { LostRequestDetailsScreenRouteProp } from "navigation";
import Logger from "utils/Logger";
import { formatApiDate, formatApiDateOnly, formatApiTimeOnly } from "utils/date";

const LabelAndValue = ({ label, value }: { label?: string; value: string }) => (
  <View style={styles.LabelAndValue}>
    <TextWrapper style={styles.label}>{label}</TextWrapper>
    <TextWrapper>{value}</TextWrapper>
  </View>
);
export const BottomSheetHeader = (
  navigate: any,
  lostRequestNumber?: string,
  listLength?: string,
) => (
  <>
    <View style={styles.bottomSheetHeaderRow}>
      <TextWrapper fontFamily={fonts.poppins.bold}>
        {(localStrings.requestBags || "") + (listLength || "")}
      </TextWrapper>
      <Button
        labelStyle={styles.addMoreButtonLabel}
        icon={() => (
          <IconButton
            name={"scan"}
            customStyle={styles.addMoreButtonIcon}
            color="#507EEE"
          />
        )}
        onPress={() => {
          navigate.replace("Scanning", {
            type: "LOSTBAGS",
            lostRequestNumber,
          });
        }}
        style={styles.addMoreButton}
      >
        {localStrings.addMore}
      </Button>
    </View>
  </>
);

const bagCard = ({
  label,
  value,
  onPress,
  onPressCard,
}: {
  label: string;
  value: string;
  onPress: () => void;
  onPressCard: () => void;
}) => (
  <>
    <TouchableWithoutFeedback onPress={onPressCard}>
      <View style={styles.bagCardContainer}>
        <View style={styles.bagCardLabelRow}>
          <IconButton name="right" />
          <TextWrapper color="#7D7D7D">{label}</TextWrapper>
        </View>
        <TextWrapper>{`#${value}`}</TextWrapper>
        <Icon
          icon="information" // Material Design icon for info
          size={24}
          onPress={onPress}
        />
      </View>
    </TouchableWithoutFeedback>
  </>
);
const LostRequestDetails = () => {
  const navigate = useNavigation<any>();
  const route = useRoute<LostRequestDetailsScreenRouteProp>();
  const { params } = route;
  const bottomSheetRef = React.useRef<BottomSheetModalMethods>(null);
  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();
  const lostRequestNumber = params?.lostRequest
    ? params?.lostRequest?.pk
    : params?.lostRequestNumber;

  //handle search bags
  const [query, setQuery] = useState<string>("");
  const [resetPage, setResetPage] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [reportModalVisible, setReportModalVisible] = useState<boolean>(false);
  const [bagDetailsData, setBagDetailsData] = useState<any>(false);
  const {
    Bags: {
      list: list,
      total,
      endReached: listEndReached,
      isLoading: listLoading,
      error: listError,
    },
  } = useSelector((state: RootState) => state.bags);

  const fetchBagsLost = useCallback(
    (pageNumber: number) =>
      dispatch(
        getBagsByStatusORByID({
          page: pageNumber,
          lost_request_id: lostRequestNumber,
          bag_tag_no: query,
        }),
      ),
    [dispatch, query, page],
  );

  useFocusEffect(
    React.useCallback(() => {
      _.isEmpty(list) && fetchBagsLost(1);
      //while leaveing the screen the empty state is appearing so we need to handle it
      // return () => {
      //   dispatch(clearBagsData());
      // };
    }, []),
  );

  useEffect(() => {
    let timeOut: number;
    if (query && query !== "") {
      dispatch(clearBagsData());
      setResetPage(true);
      setPage(1);
      timeOut = setTimeout(() => {
        Logger.debug("LostRequestDetails", { timeOutPage: page });
        dispatch(
          getBagsByStatusORByID({
            page: 1,
            lost_request_id: lostRequestNumber,
            bag_tag_no: query,
          }),
        );
        setResetPage(false);
      }, 1000);
    }

    return () => {
      clearTimeout(timeOut);
      setBagDetailsData(undefined);
      dispatch(clearBagsData());
    };
  }, [query]);

  useEffect(() => {
    _.isEmpty(list) && fetchBagsLost(1);
    bottomSheetRef.current?.present();
    // () => {
    //   dispatch(clearBagsData());
    // };
  }, []);

  useEffect(() => {
    _getHistory({ lostRequestNumber });
    dispatch(
      getBagsByStatusORByID({
        page: 1,
        lost_request_id: lostRequestNumber,
      }),
    );
  }, []);

  const getHistory = useCallback(
    async (args?: { lostRequestNumber?: string }) => {
      return await LostRequestService.getHistory({
        query: args?.lostRequestNumber,
      });
    },
    [],
  );
  const {
    lazyApiCall: _getHistory,
    state: { data, isLoading, error },
    resetApiCallState,
  } = useApiState<
    CreateLostApiResponse | undefined,
    CreateLostApiResponse | undefined,
    { lostRequestNumber?: string }
  >({
    apiCall: getHistory,
    isLazy: true,
  });
  // useEffect(() => {
  //   // LostRequestService.getHistory({ query: params?.lostRequestNumber }).then(
  //   //   (data) => {
  //   //   },
  //   // );
  //   // dispatch(
  //   //   getHistoryLostRequest({
  //   //     query: 223,
  //   //   }),
  //   // );

  //   //     BagsService.getBagsByStatusORByID({
  //   //       page: 1,
  //   //       lost_request_id: 222,
  //   //     }).then((data)=>{

  //   //     });
  //   _getHistory({ lostRequestNumber });
  // }, []);

  const onCardPress = (item: Bag) => {
    setBagDetailsData(item);
  };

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
  Logger.debug("LostRequestDetails", "Lost request created at", params?.lostRequest?.created_at)
  return (
    <Screen
      backButtonTitle={`Lost Request ${lostRequestNumber}`}
      titleProps={{
        fontFamily: fonts.poppins.semiBold,
        bottom: 8,
        marginLeft: -60,
      }}
      // backButtonTitle=""
      withBack={true}
      whiteBackground={true}
      onBack={() => {
        navigate.goBack();
      }}
      headerRightSideComponent={
        <TouchableOpacity
          onPress={() => {
            setReportModalVisible(true);
          }}
        >
          <TextWrapper fontFamily={fonts.poppins.semiBold} color="#E60000">
            {localStrings.reportButtonTitle}
          </TextWrapper>
        </TouchableOpacity>
      }
    >
      {isLoading ? (
        Loading({
          width: 50,
          height: 50,
          marginHorizontal: "45%",
          marginVertical: "30%",
        })
      ) : (
        <>
          <View style={styles.cardContainer}>
            {LabelAndValue({
              label: localStrings.createdAt,
              value: formatApiDate(
                params?.lostRequest
                  ? params?.lostRequest?.created_at
                  : ((data as any)?.data?.[0]?.created_at as string),
              ),
            })}
            {LabelAndValue({
              label: localStrings.lostBags,
              value: total?.toString() || "",
            })}
          </View>
          <TextWrapper
            fontFamily={fonts.poppins.semiBold}
            style={styles.sectionHeader}
          >
            {localStrings.lostRequesSubTitle}
          </TextWrapper>
          {bagDetailsData && (
            <View style={styles.cardContainer}>
              {bagDetailsData && (
                <TextWrapper
                  fontFamily={fonts.poppins.bold}
                  style={styles.bagDetailsTitle}
                >{`Bag#${bagDetailsData?.bag_tag_no}`}</TextWrapper>
              )}
              {bagDetailsData &&
                LabelAndValue({
                  label: localStrings.flightnumber,
                  value: bagDetailsData?.flight?.flight_number || "",
                })}
              {bagDetailsData &&
                LabelAndValue({
                  label: localStrings.airline,
                  value: bagDetailsData?.flight?.airline_name || "",
                })}
              {bagDetailsData &&
                LabelAndValue({
                  label: localStrings.arrivalTime,
                  value: formatApiTimeOnly(bagDetailsData?.flight?.flight_time),
                })}
              {bagDetailsData &&
                LabelAndValue({
                  label: localStrings.flightDate,
                  value: formatApiDateOnly(bagDetailsData?.flight?.flight_time),
                })}
            </View>
          )}
          <Report
            reportedItem={
              localStrings.lostRequest + ` ${params?.lostRequest?.pk}`
            }
            isVisible={reportModalVisible}
            onClose={() => {
              setReportModalVisible(false);
            }}
            modelId={lostRequestNumber}
          />
          <BottomSheetModal
            bottomSheetModalRef={bottomSheetRef}
            enableClose={false}
            autoOpen={true}
          >
            <BottomSheetView style={styles.bottomSheetContent}>
              {BottomSheetHeader(
                navigate,
                lostRequestNumber,
                total?.toString() || "",
              )}
              <SearchBar
                data={[]}
                filterKey="flightNumber"
                onFilterSuccess={() => {}}
                customStyle={styles.searchBar}
                onCustomFilter={(text) => {
                  setQuery(text);
                  Logger.debug("LostRequestDetails", { text });
                }}
              />
              <FlatListWithPagination
                list={filterDuplicates(list)}
                resetPage={resetPage}
                isListLoading={listLoading}
                renderItem={({ item }: { item: Bag }) => (
                  <>
                    {bagCard({
                      label: localStrings.bagCode || "Bag Code",
                      value: item?.bag_tag_no,
                      onPressCard: () => {
                        setBagDetailsData(item);
                      },
                      onPress: () => {
                        navigate.navigate("BagDetails", {
                          bag: item,
                        });
                      },
                    })}
                  </>
                )}
                emptyMessage={"You have no Bags assigned so far."}
                customStyle={styles.paginationList}
                key={"bags-lost-list"}
                getNext={fetchBagsLost}
                endReached={listEndReached}
                error={listError}
              />
            </BottomSheetView>
          </BottomSheetModal>
        </>
      )}
    </Screen>
  );
};

// define your styles
const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 10,
    marginHorizontal: 15,
    padding: 20,
    backgroundColor: "#F9F9F9",
  },
  LabelAndValue: {
    justifyContent: "space-between",
    flexDirection: "row",
    marginBottom: 10,

    alignItems: "center",
  },
  label: {
    color: "#7D7D7D",
  },
  bottomSheetHeaderRow: {
    marginTop: -20,
    justifyContent: "space-between",
    flexDirection: "row",
    marginBottom: 10,
    alignItems: "center",
  },
  addMoreButtonLabel: {
    fontFamily: fonts.poppins.bold,
    color: "#002788",
    fontSize: 16,
    textAlign: "center",
    marginLeft: 10,
    marginTop: 30,
  },
  addMoreButtonIcon: {
    marginTop: 24,
    textAlign: "center",
    marginLeft: 30,
  },
  addMoreButton: {
    bottom: 8,
    backgroundColor: "transparent",
    color: "#E60000",
  },
  bagCardContainer: {
    borderWidth: 1,
    borderColor: "#C7C7C7",
    borderRadius: 5,
    marginVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingRight: 10,
  },
  bagCardLabelRow: {
    marginVertical: 7,
    flexDirection: "row",
    alignItems: "center",
  },
  sectionHeader: {
    margin: 20,
  },
  bagDetailsTitle: {
    marginTop: 10,
    marginBottom: 5,
  },
  bottomSheetContent: {
    margin: 10,
  },
  searchBar: {
    marginBottom: 10,
  },
  paginationList: {
    marginHorizontal: 0,
  },
});

//make this component available to the app
export default LostRequestDetails;
