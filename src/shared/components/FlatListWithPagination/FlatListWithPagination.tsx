import { useTheme } from "@react-navigation/native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { images, lotties } from "@theme/themes";
import { AxiosError } from "axios";
import LottieView from "lottie-react-native";
import React, { FC, useEffect, useState } from "react";
import {
  Image,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import { FlatList } from "react-native-gesture-handler";
import { localStrings } from "shared/localization";
import { responsiveStyles } from "utils/responsiveness/responsive";

interface FlatListWithPaginationProps {
  renderItem: ({ item }: { item: any }) => React.ReactElement | null;
  list: any[];
  isListLoading: boolean;
  endReached: boolean;
  getNext: (pageNumber: number) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  error?: Error | null | AxiosError;
  customStyle?: ViewStyle;
  emptyMessage?: string;
  emptyStateTitle?: string;
  resetPage?: boolean;
}

const FlatListWithPagination: FC<FlatListWithPaginationProps> = ({
  list,
  getNext,
  renderItem,
  endReached,
  isListLoading,
  emptyStateTitle,
  resetPage,
  error,
  emptyMessage,
  customStyle,
  onRefresh,
  isRefreshing,
}) => {
  const theme = useTheme();
  const [page, setPage] = useState<number>(1);
  const [onMomentumScrollBegin, setOnMomentumScrollBegin] = useState(true);

  useEffect(() => {
    if (resetPage) {
      setPage(1);
    }
  }, [resetPage]);
  const onEndReachedHandler = () => {
    if (endReached) return;
    if (!onMomentumScrollBegin && !isListLoading) {
      if (resetPage) {
        setPage(1);
        setOnMomentumScrollBegin(true);
      } else {
        const nextPage = page + 1;
        getNext(nextPage);
        setPage(nextPage);
        setOnMomentumScrollBegin(true);
      }
    }
  };

  const renderEmptyListUI = () => {
    if (error) {
      return (
        <View style={styles.errorContainer}>
          <Icon
            size={50}
            type={IconType.AntDesign}
            name="warning"
            color={theme.colors.blueLike}
          />
          <Text>{localStrings.somethingWentWrong}</Text>
          <TouchableOpacity
            onPress={() => getNext(page)}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>
              {localStrings.tryAgain}
            </Text>
            <Icon
              type={IconType.Entypo}
              name="ccw"
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        </View>
      );
    }

    if (isListLoading) {
      return (
        <View style={styles.loadingContainer}>
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.loadingAnimation}
            autoPlay={true}
            progress={1}
          />
        </View>
      );
    }

    return (
      <View style={styles.emptyStateContainer}>
        <Image
          style={styles.emptyStateImage}
          source={images.emptyState}
        />
        <Text color="#7D7D7D">
          {emptyStateTitle
            ? emptyStateTitle
            : emptyMessage
            ? emptyMessage
            : "You have no flights assigned so far."}
        </Text>
      </View>
    );
  };

  const renderListFooterUI = () => {
    if (isListLoading && list?.length > 0) {
      return (
        <LottieView
          source={lotties.loading}
          loop={true}
          style={styles.footerLoader}
          autoPlay={true}
          progress={1}
        />
      );
    }

    if (endReached) {
      return list?.length !== 0 ? (
        <Text color="black">{localStrings.nothing}</Text>
      ) : (
        <></>
      );
    }

    return null;
  };

  return (
    <FlatList
      data={list}
      contentContainerStyle={[styles.contentContainer, customStyle]}
      keyboardShouldPersistTaps={"handled"}
      renderItem={renderItem}
      keyExtractor={(item, index) => index.toString()}
      ListEmptyComponent={renderEmptyListUI()}
      ListFooterComponentStyle={styles.listFooterComponent}
      onMomentumScrollBegin={() => setOnMomentumScrollBegin(false)}
      onEndReachedThreshold={0.1}
      onEndReached={onEndReachedHandler}
      ListFooterComponent={renderListFooterUI()}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing || false}
          onRefresh={onRefresh}
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    marginTop: 250,
    justifyContent: "center",
    alignItems: "center",
  },
  retryButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  retryButtonText: {
    fontSize: 12,
    marginHorizontal: 6,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 150,
  },
  loadingAnimation: {
    width: 70,
    height: 70,
  },
  emptyStateContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: responsiveStyles.height(2),
  },
  emptyStateImage: {
    marginBottom: responsiveStyles.scaleSize(10),
  },
  footerLoader: {
    width: 50,
    height: 50,
  },
  contentContainer: {
    marginHorizontal: 20,
    paddingBottom: 80,
  },
  listFooterComponent: {
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 50,
  },
});

export default FlatListWithPagination;
