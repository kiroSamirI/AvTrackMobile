import React from "react";
import { StyleSheet, View } from "react-native";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { responsiveStyles } from "utils/responsiveness/responsive";

type Props = {
  label?: string;
  value?: string;
};

/** Label/value row for detail cards — avoids overlap on narrow screens and RTL. */
const DetailLabelValue = ({ label, value }: Props) => {
  const display = value?.trim() ? value : "—";

  return (
    <View style={styles.row}>
      <TextWrapper style={styles.label} numberOfLines={4}>
        {label}
      </TextWrapper>
      <TextWrapper
        style={styles.value}
        fontFamily={fonts.poppins.medium}
        numberOfLines={4}
      >
        {display}
      </TextWrapper>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: responsiveStyles.scaleSize(8),
    gap: responsiveStyles.scaleSize(10),
  },
  label: {
    flex: 1,
    flexShrink: 1,
    maxWidth: "52%",
    color: "#7D7D7D",
    fontSize: responsiveStyles.fontSize(12),
  },
  value: {
    flex: 1,
    flexShrink: 1,
    textAlign: "right",
    color: "#040404",
    fontSize: responsiveStyles.fontSize(12),
  },
});

export default DetailLabelValue;