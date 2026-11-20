import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigation, useTheme } from "@react-navigation/native";
import { TextInput, View } from "react-native";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import createStyles from "./SearchBar.styles";
import _ from "lodash";
import { SCREENS } from "@shared-constants";
import { UseHoneyWellRead } from "shared/Hooks/useHoneyWellRead";
import { localStrings } from "shared/localization";
import Logger from "utils/Logger";

type SearchBarProps = {
  onFilterSuccess: (data: any[]) => void;
  onCustomFilter?: (text: string) => void;
  data: any[];
  screenName?: keyof typeof SCREENS;
  filterKey: string;
  customStyle?: object;
  withNavigation?: boolean;
  rushHistory?: boolean;
};

const SearchBar = forwardRef<Pick<TextInput, "focus" | "blur">, SearchBarProps>(
  (
    {
      data,
      filterKey,
      onFilterSuccess,
      onCustomFilter,
      customStyle,
      screenName,
      rushHistory,
      withNavigation = false,
    },
    ref,
  ) => {
    const theme = useTheme();
    const { colors } = theme;
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [searchTerm, setSearchTerm] = useState("");
    const textInputRef = useRef<TextInput>(null);

    const navigation = useNavigation<any>();
    useImperativeHandle(
      ref,
      () => ({
        focus: () => textInputRef.current?.focus(),
        blur: () => textInputRef.current?.blur(),
      }),
      [],
    );

    useEffect(() => {}, [searchTerm, data, filterKey, onFilterSuccess]);
    const onChangeText = (text: string) => {
      Logger.debug("SearchBar", { text });
      setSearchTerm(text);
      if (_.isFunction(onCustomFilter)) {
        onCustomFilter(text);
      } else {
        const filteredData = data.filter((item: { [x: string]: string }) =>
          item[filterKey].toLowerCase().includes(searchTerm.toLowerCase()),
        );
        onFilterSuccess(filteredData);
      }
    };

    const scanValue = UseHoneyWellRead(onChangeText);

    return (
      <View style={[styles.inputContainer, customStyle]}>
        <Icon
          name="search1"
          style={styles.inlineStyle1}
          color={colors.mediumGray}
          type={IconType.AntDesign}
        />
        <TextInput
          ref={textInputRef}
          placeholder={localStrings.searchPlaceholder}
          placeholderTextColor={colors.mediumGray}
          style={styles.inputField}
          onFocus={() => {
            if (withNavigation && screenName) {
              navigation.navigate(SCREENS[`${screenName}`], {
                autoFocus: true,
                rushHistory,
              });
            }
          }}
          onChangeText={onChangeText}
          value={searchTerm || scanValue?.data}
        />
        <Icon
          style={styles.inlineStyle2}
          name="line-scan"
          color={colors.mediumGray}
          type={IconType.MaterialCommunityIcons}
        />
      </View>
    );
  },
);

SearchBar.displayName = "SearchBar";

export default SearchBar;
