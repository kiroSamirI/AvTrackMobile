/* eslint-disable camelcase */
import React, { useEffect, useRef, useState } from "react";
import { Control, Controller, FieldValues } from "react-hook-form";
import { useTheme } from "@react-navigation/native";
import Text from "@shared-components/TextWrapper/TextWrapper";
import { useApiState } from "utils/hooks";
import _ from "lodash";
import Toast from "react-native-toast-message";
import { useSelector } from "react-redux";
import { RootState } from "utils/store";
import LottieView from "lottie-react-native";
import { lotties, images } from "@theme/themes";
import Icon, { IconType } from "react-native-dynamic-vector-icons";

import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  ViewStyle,
} from "react-native";
import fonts from "@fonts";
import { localStrings } from "shared/localization";
import { Dropdown } from "react-native-element-dropdown";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { AxiosError } from "axios";
import Logger from "utils/Logger";

interface DropdownFormProps {
  name: string;
  fetchItems: (
    pageNumber: number,
    query?: string,
  ) => Promise<any>;
  onSubmitFun: (params: any) => Promise<any>;
  reportedItem?: string;
  endReached?: boolean;
  getNext?: (pageNumber: number) => void;
  error?: Error | null | AxiosError;
  onSelected?: (items: any) => void;
  onselected?: (items: any) => void;
  emptyMessage?: string;
  emptyStateTitle?: string;
  resetPage?: boolean;
  customStyle?: ViewStyle;
  control: Control<FieldValues>;
  handleSubmit?: any;
  reset?: any;
  rules?: any;
  onRefresh?: () => void;
  formatFun?: (items: any) => any;
  isRefreshing?: boolean;
  title: string;
  typePlaceholder: string;
}

const FormController = Controller as any;

const DropdownForm = ({
  fetchItems,
  onSubmitFun,
  getNext,
  error,
  handleSubmit,
  emptyMessage,
  emptyStateTitle,
  resetPage = false,
  customStyle,
  onRefresh,
  onSelected,
  control,
  name,
  rules,
  reset,
  formatFun,
  title,
  typePlaceholder,
  isRefreshing = false,
}: DropdownFormProps) => {
  const [items, setItems] = useState<{ label: string; value: string }[]>([]);
  const theme = useTheme();

  const [isDropdownDisabled, setIsDropdownDisabled] = useState<boolean>(true);
  const [endReached, setEndReached] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [isFocus, setIsFocus] = useState(false);
  const [isLoadingItems, setIsLoadingItems] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const latestRequestId = useRef(0);
  const isFirstQuery = useRef(true);

  useEffect(() => {
    if (resetPage) {
      setPage(1);
    }
  }, [resetPage]);

  const fetchItemsData = async (pageNum = 1) => {
    const requestId = ++latestRequestId.current;
    setIsLoadingItems(true);
    try {
      const response = (await fetchItems(pageNum, query)) as any;
      // Ignore responses that arrive after a newer search was started.
      if (requestId !== latestRequestId.current) return;
      if (_.isEmpty(response?.data)) {
        setEndReached(true);
      }
      const result = (formatFun ? formatFun(response?.data) : response?.data || response) as {
        label: string;
        value: string;
      }[];
      if (pageNum === 1) {
        setItems(_.uniqBy(result, "value"));
      } else {
        // Some endpoints (e.g. airlines) ignore `page` and return the same items
        // again, so skip duplicates and stop paging once nothing new comes back.
        setItems((prevItems) => {
          const newItems = _.differenceBy(_.uniqBy(result, "value"), prevItems, "value");
          if (newItems.length === 0) {
            setEndReached(true);
          }
          return [...prevItems, ...newItems];
        });
      }
    } catch (err) {
      Logger.error("Dropdown", "Error fetching items:", err);
    } finally {
      if (requestId === latestRequestId.current) {
        setIsLoadingItems(false);
      }
    }
  };

  // Debounce typing so the API is only hit once the user pauses.
  useEffect(() => {
    const timeout = setTimeout(() => setQuery(searchText.trim()), 400);
    return () => clearTimeout(timeout);
  }, [searchText]);

  // A new search starts again from the first page.
  useEffect(() => {
    if (isFirstQuery.current) {
      isFirstQuery.current = false;
      return;
    }
    setEndReached(false);
    if (page === 1) {
      fetchItemsData(1);
    } else {
      setPage(1);
    }
  }, [query]);

  const {
    state: submitState,
    lazyApiCall: submitForm,
    resetApiState: resetSubmitState,
  } = useApiState({ apiCall: onSubmitFun, isLazy: true }) as any;

  useEffect(() => {
    fetchItemsData(page);
  }, [page]);

  // Keep the dropdown usable while a search has no results, so the user can edit it.
  const isSearching = query.length > 0 || searchText.length > 0;

  useEffect(() => {
    setIsDropdownDisabled(_.isEmpty(items) && !isSearching);
  }, [items, isSearching]);

  useEffect(() => {
    if (!_.isEmpty(submitState.error)) {
      Toast.show({
        autoHide: true,
        type: "error",
        text1: localStrings.somethingWentWrong,
        text2Style: [styles.toastText, { color: theme.colors.heavyRed }],
        visibilityTime: 2000,
        text2: localStrings.toastErrorDesc2,
      });
    }
    if (!_.isEmpty(submitState.data) && !submitState.isLoading) {
      Toast.show({
        autoHide: true,
        type: "success",
        text1: localStrings.success,
        text2Style: [styles.toastText, { color: theme.colors.heavyGreen }],
        text2: localStrings.toastSucces,
        visibilityTime: 2000,
      });

      (reset as any)?.();
      resetSubmitState();
    }
  }, [submitState]);

  const handleLoadMore = () => {
    if (endReached || isLoadingItems) return;
    const nextPage = page + 1;
    if (getNext) {
      getNext(nextPage);
    } else {
      fetchItemsData(nextPage);
    }
    setPage(nextPage);
  };

  const renderEmptyState = () => {
    if (error) {
      return (
        <View style={styles.emptyStateErrorContainer}>
          <Icon
            size={50}
            type={IconType.AntDesign}
            name="warning"
            color={theme.colors.blueLike}
          />
          <Text>{localStrings.somethingWentWrong}</Text>
          <TouchableOpacity
            onPress={() => (getNext ? getNext(page) : fetchItemsData(page))}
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

    if (isLoadingItems && items.length === 0) {
      return (
        <View style={styles.emptyStateLoadingContainer}>
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.emptyStateLoader}
            autoPlay={true}
            progress={1}
          />
        </View>
      );
    }

    if (items.length === 0) {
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
              : "No items available."}
          </Text>
        </View>
      );
    }

    return null;
  };

  const renderFooter = () => {
    if (isLoadingItems && items.length > 0) {
      return (
        <View style={styles.footerLoaderContainer}>
          <LottieView
            source={lotties.loading}
            loop={true}
            style={styles.footerLoader}
            autoPlay={true}
            progress={1}
          />
        </View>
      );
    }

    // if (endReached && items.length > 0) {
    //   return (
    //     <View style={styles.inlineStyle1}>
    //       <Text color="black">{localStrings.nothing}</Text>
    //     </View>
    //   );
    // }

    return null;
  };

  const handleScroll = ({ nativeEvent }: any) => {
    const isCloseToBottom = ({
      layoutMeasurement,
      contentOffset,
      contentSize,
    }: any) => {
      const paddingToBottom = 20;
      return (
        layoutMeasurement.height + contentOffset.y >=
        contentSize.height - paddingToBottom
      );
    };

    if (isCloseToBottom(nativeEvent) && !isLoadingItems && !endReached) {
      handleLoadMore();
    }
  };

  return (
    <View style={[styles.container, customStyle]}>
      <>
        {!isSearching && renderEmptyState()}
        {(items.length > 0 || isSearching) && (
          <View style={styles.dropdownSection}>
            <Text
              style={styles.dropdownTitle}
              fontFamily={fonts.poppins.semiBold}
              color="black"
            >
              {title}
            </Text>
            <FormController
              control={control}
              name={name}
              handleSubmit={handleSubmit}
              rules={rules}
              render={({ 
                field: { onChange, value },
                fieldState: { error },
              }: any) => (
                <>
                  <Dropdown
                    value={value as unknown as string}
                    data={items}
                    valueField={"value" as never}
                    labelField={"label" as never}
                    iconStyle={[
                      styles.dropdownIcon,
                      isDropdownDisabled
                        ? { tintColor: theme.colors.lightGray }
                        : undefined,
                    ]}
                    itemTextStyle={[
                      styles.dropdownItemText,
                      { color: theme.colors.lightText },
                    ]}
                    selectedTextStyle={[
                      styles.dropdownSelectedText,
                      { color: theme.colors.lightText },
                    ]}
                    style={[
                      styles.dropdownField,
                      {
                        borderColor: error
                          ? theme.colors.heavyRed
                          : theme.colors.borderColor,
                      },
                    ]}
                    placeholder={typePlaceholder}
                    placeholderStyle={[
                      styles.dropdownPlaceholder,
                      { color: theme.colors.borderColor },
                    ]}
                    onChange={(item) => {
                      onSelected?.(item.value);
                      onChange(item.value);
                    }}
                    disable={isDropdownDisabled}
                    onFocus={() => setIsFocus(true)}
                    onBlur={() => setIsFocus(false)}
                    search
                    searchPlaceholder={localStrings.searchPlaceholder}
                    onChangeText={setSearchText}
                    // Results are already filtered by the API.
                    searchQuery={() => true}
                    inputSearchStyle={styles.searchInput}
                    renderItem={(item, selected) => (
                      <View style={styles.item}>
                        <Text
                          style={[
                            styles.textItem,
                            {
                              color: selected
                                ? theme.colors.primary
                                : theme.colors.lightText,
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                        {selected && (
                          <Icon
                            type={IconType.Ionicons}
                            name="checkmark"
                            size={20}
                            color={theme.colors.primary}
                          />
                        )}
                      </View>
                    )}
                    flatListProps={{
                      onEndReached: handleLoadMore,
                      onEndReachedThreshold: 0.5,
                      ListFooterComponent: renderFooter,
                      onScroll: handleScroll,
                    }}
                  />
                  {error && (
                    <Text style={[styles.errorText, { color: theme.colors.heavyRed }]}>
                      {error.message}
                    </Text>
                  )}
                </>
              )}
            />
          </View>
        )}
        {!isFocus && renderFooter()}
      </>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "space-between",
    padding: 10,
    width: "100%",
    // flex: 1,
    borderRadius: 5,
  },
  item: {
    padding: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  textItem: {
    flex: 1,
    fontSize: 16,
  },
  toastText: {
    fontSize: 14,
  },
  emptyStateErrorContainer: {
    marginTop: 50,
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
  emptyStateLoadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyStateLoader: {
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
  footerLoaderContainer: {
    alignItems: "center",
    marginVertical: 10,
  },
  footerLoader: {
    width: 50,
    height: 50,
  },
  dropdownSection: {
    marginBottom: 20,
  },
  dropdownTitle: {
    marginBottom: 10,
  },
  dropdownIcon: {},
  dropdownItemText: {
    textAlign: "left",
  },
  dropdownSelectedText: {
    textAlign: "left",
  },
  dropdownField: {
    borderWidth: 1,
    height: 50,
    borderRadius: 4,
    paddingHorizontal: 10,
  },
  dropdownPlaceholder: {},
  searchInput: {
    height: 44,
    borderRadius: 4,
    fontSize: 14,
    textAlign: "auto",
  },
  errorText: {},
});

export default DropdownForm;
