import React, { useState } from "react";
import { Dropdown } from "react-native-element-dropdown";
import { useTheme } from "@react-navigation/native";
import Logger from "utils/Logger";

const DropdownMenu = ({ control, placeholder, onChange, error, value }: any) => {
  const theme = useTheme();
  const items = [
    { label: "issue 1", value: 1 },
    { label: "issue 2", value: 2 },
    { label: "issue 3", value: 3},
  ];
  const [isDropdownDisabled, setIsDropdownDisabled] = useState<boolean>(false);

  const { colors } = theme;

  Logger.debug("dropdownMenu", { error});
  return (
    <>
      <Dropdown
        value={value as unknown as string}
        data={items}
        valueField={"value" as never}
        labelField={"label" as never}
        iconStyle={{
          tintColor: isDropdownDisabled ? theme.colors.lightGray : undefined,
        }}
        itemTextStyle={{
          textAlign: "left",
          color: theme.colors.lightText,
        }}
        selectedTextStyle={{
          textAlign: "left",
          color: theme.colors.lightText,
        }}
        style={{
          borderWidth: 1,
          borderColor: error ? 'red' : theme.colors.borderColor,
          height: 50,
          borderRadius: 4,
          paddingHorizontal: 10,
          backgroundColor: "#fff"
        }} // main style
        placeholder={placeholder}
        placeholderStyle={{ color: colors.borderColor }}
        onChange={(item) => onChange(item?.value)}
        disable={isDropdownDisabled}
      />
    </>
  );
};

export default DropdownMenu;
