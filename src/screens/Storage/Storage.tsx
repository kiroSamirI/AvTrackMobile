import { useIsFocused, useNavigation } from "@react-navigation/native";
import { AnyAction } from "@reduxjs/toolkit";
import AVLogo from "@shared-components/AVLogo/AVLogo";
import LogoutButton from "@shared-components/LogoutButton/LogoutButton";
import FlatListWithPagination from "@shared-components/FlatListWithPagination/FlatListWithPagination";
import FlightCard from "@shared-components/FlightCard/FlightCard";
import InfoCard from "@shared-components/InfoCard/InfoCard";
import SearchBar from "@shared-components/SearchBar/SearchBar";
import SectionCard from "@shared-components/SectionCard/SectionCard";
import { SCREENS } from "@shared-constants";
import React, { FC, useCallback, useEffect, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import Button from "@shared-components/Button";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import RenderHtml from "react-native-render-html";
import { useDispatch, useSelector } from "react-redux";
import { ThunkDispatch } from "redux-thunk";
import { Area } from "shared/@types/Store";
import { StoreBags } from "shared/@types/StoreBags";
import { localStrings } from "shared/localization";
import Screen from "shared/screen/Screen";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { RootState } from "utils/store";
import { getStoreBags, getStoreData } from "utils/store/actions/store";
import Logger from "utils/Logger";

interface StorageProps {}

const StorageScreen: FC<StorageProps> = () => {
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const isFocused = useIsFocused();
  // const { belt } = useSelector((state: RootState) => state?.belt);
  const navigation = useNavigation<any>();

  const {
    storeBags: {
      list: storeBags,
      endReached: storeBagsEndReached,
      isLoading: storeBagsLoading,
      error: storeBagsError,
      storeBagsCount,
    },
    store: {
      data: storeData,
      isLoading: storeDataLoading,
      error: storeDataError,
      storeCapacity,
    },
  } = useSelector((state: RootState) => state.store);
  const { belt } = useSelector((state: RootState) => state.belt);

  Logger.debug("Storage", { storeData, storeDataLoading, storeDataError });

  const dispatch: ThunkDispatch<RootState, void, AnyAction> = useDispatch();

  const fetchStoreBags = useCallback(
    (pageNumber: number) =>
      dispatch(
        getStoreBags({ storeId: belt?.userBelt?.qr_for?.pk, page: pageNumber }),
      ),
    [dispatch, activeIndex],
  );

  const fetchStoreSection = useCallback(
    () => dispatch(getStoreData({ storeId: belt?.userBelt?.qr_for?.pk ?? "" })),
    [dispatch, activeIndex],
  );

  useEffect(() => {
    if (activeIndex === 0 && !storeDataLoading) {
      fetchStoreSection();
    } else if (activeIndex === 1 && !storeBagsLoading) {
      fetchStoreBags(1);
    }
  }, [activeIndex, isFocused]);

  useEffect(() => {
    fetchStoreSection();
    fetchStoreBags(1);
  }, []);

  function filterDuplicates(list: any[]) {
    const seenPks = new Set();
    const filteredList = list.filter((item: { pk: unknown }) => {
      if (seenPks.has(item.pk)) {
        return false;
      } else {
        seenPks.add(item.pk);
        return true;
      }
    });

    return filteredList;
  }

  const tabStyle = {
    active: {
      color: "white",
      bgColor: "#002788",
    },
    inactive: {
      color: "#002788",
      bgColor: "white",
    },
  };

  const totalBagsInStoreMarkdown = `
  <p style="color: ${
    activeIndex === 1 ? tabStyle.active.color : tabStyle.inactive.color
  }; font-size: ${responsiveStyles.fontSize(
    24,
  )}px; font-weight: bold; font-family: Arial, sans-serif;">${storeBagsCount}<sub style="color: ${
    activeIndex === 1 ? tabStyle.active.color : tabStyle.inactive.color
  }; font-size: ${responsiveStyles.fontSize(
    17,
  )}px; font-weight: bold; font-family: Arial, sans-serif;">B</sub></p>`;

  const storeCapacityMarkdown = `
  <p style="color: ${
    activeIndex === 0 ? tabStyle.active.color : tabStyle.inactive.color
  }; font-size: ${responsiveStyles.fontSize(
    24,
  )}px; font-weight: bold; font-family: Arial, sans-serif;">${storeCapacity}<sub style="color: ${
    activeIndex === 0 ? tabStyle.active.color : tabStyle.inactive.color
  }; font-size: ${responsiveStyles.fontSize(
    17,
  )}px; font-weight: bold; font-family: Arial, sans-serif;">B</sub></p>`;

  const renderContent = () => {
    if (activeIndex === 0) {
      return (
        <FlatListWithPagination
          list={storeData?.areas ? storeData?.areas : []}
          isListLoading={storeDataLoading}
          endReached={true}
          getNext={() => {}}
          error={storeDataError}
          customStyle={styles.flatList}
          renderItem={({ item }: { item: Area }) => (
            <>
              <SectionCard
                airline={storeData?.location ?? ""}
                onCardPress={() => {
                  navigation.navigate(SCREENS.STOREAIRLINES, {
                    areaId: item.pk,
                    areaName: item.name,
                    status: item.status,
                  });
                }}
                sectionName={item.name}
                bagCount={item.bags_count || 0}
              />
            </>
          )}
        />
      );
    } else {
      return (
        <FlatListWithPagination
          list={filterDuplicates(storeBags)}
          endReached={storeBagsEndReached}
          customStyle={styles.flatList}
          isListLoading={storeBagsLoading}
          error={storeBagsError}
          renderItem={({ item }: { item: StoreBags }) =>
            item?.bag?.bag_tag_no ? (
              <FlightCard
                flightNumber={item?.bag?.flight?.flight_number}
                airline={item?.bag?.flight?.airline_name}
                status={item?.bag?.bag_tag_no}
                bagNumber={item?.bag?.bag_tag_no}
                bagCreationDate={item?.bag?.created_at}
                onCardPress={() => {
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
          getNext={fetchStoreBags}
        />
      );
    }
  };
  //handle isbelt or is store from navigation params
  return (
    <Screen
      withGradient={false}
      headerLeftSideComponent={<AVLogo style={styles.headerLogo} />}
      headerRightSideComponent={<LogoutButton />}
    >
      <View style={styles.headerContent}>
        <SearchBar
          withNavigation
          data={[]}
          screenName={"STORAGESEARCH"}
          onFilterSuccess={() => {}}
          filterKey=""
        />
        <View style={styles.actionRow}>
          <Button
            onPress={() => navigation.navigate(SCREENS.STOREDELIVER)}
            customStyle={styles.deliverButton}
          >
            <TextWrapper color="white" fontFamily={fonts.poppins.semiBold}>
              {localStrings.deliverBags}
            </TextWrapper>
          </Button>
          <Button
            onPress={() =>
              navigation.navigate(SCREENS.SCANNING, {
                type: "reStore",
                withBack: true,
                title: localStrings.reStoreBags,
              })
            }
            customStyle={styles.reStoreButton}
          >
            <TextWrapper color="#002788" fontFamily={fonts.poppins.semiBold}>
              {localStrings.reStoreBags}
            </TextWrapper>
          </Button>
        </View>

        <View style={styles.infoCardsRow}>
          <InfoCard
            onPress={() => setActiveIndex(0)}
            title={localStrings.storeCapacity}
            color={
              activeIndex === 0
                ? tabStyle.active.color
                : tabStyle.inactive.color
            }
            value={<RenderHtml source={{ html: storeCapacityMarkdown }} />}
            style={{
              ...styles.storeCapacityCard,
              backgroundColor:
                activeIndex === 0
                  ? tabStyle.active.bgColor
                  : tabStyle.inactive.bgColor,
            }}
          />
          {/* Separator */}
          <View style={styles.infoCardSeparator} />
          <InfoCard
            onPress={() => setActiveIndex(1)}
            title={localStrings.totalBags}
            color={
              activeIndex === 1
                ? tabStyle.active.color
                : tabStyle.inactive.color
            }
            value={<RenderHtml source={{ html: totalBagsInStoreMarkdown }} />}
            style={{
              ...styles.totalBagsCard,
              backgroundColor:
                activeIndex === 1
                  ? tabStyle.active.bgColor
                  : tabStyle.inactive.bgColor,
            }}
          />
        </View>
      </View>
      <View style={styles.contentContainer}>{renderContent()}</View>
    </Screen>
  );
};

export default StorageScreen;

const styles = StyleSheet.create({
  flatList: {
    marginHorizontal: 0,
  },
  headerLogo: {
    width: responsiveStyles.width(24),
    resizeMode: "contain",
  },
  headerContent: {
    marginHorizontal: responsiveStyles.width(5),
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  deliverButton: {
    flex: 1,
    backgroundColor: "#002788",
  },
  reStoreButton: {
    flex: 1,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#002788",
  },
  infoCardsRow: {
    flexDirection: "row",
    height: Dimensions.get("screen").height * 0.14,
    width: "100%",
    marginTop: 21,
  },
  storeCapacityCard: {
    width: (Dimensions.get("screen").width / 2) * 0.89,
  },
  infoCardSeparator: {
    width: responsiveStyles.width(2),
  },
  totalBagsCard: {
    width: (Dimensions.get("screen").width / 2) * 0.88,
  },
  contentContainer: {
    flex: 1,
    marginHorizontal: responsiveStyles.width(5),
    marginTop: responsiveStyles.height(2),
  },
});
