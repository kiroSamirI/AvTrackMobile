// TimelineItem.js
import IconButton from "@screens/IconButton";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { formatApiDate } from "utils/date";
const TimelineItem = ({
  status,
  time,
  isLastOne,
}: {
  status: string;
  time: string;
  isLastOne: boolean;
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <IconButton name={"timeline"} color="#4CAF50" />
        {!isLastOne && <View style={styles.verticalLine}></View>}
      </View>
      <View style={((styles as any)?.textContainer(isLastOne) as any)}>
        <TextWrapper style={styles.status}>{status}</TextWrapper>
        <TextWrapper style={styles.time} color="#7D7D7D">
          {formatApiDate(time)}
        </TextWrapper>
      </View>
    </View>
  );
};

const Timeline = ({
  timelineData,
}: {
  timelineData: { status: string; time: string }[];
}) => {
  return (
    <ScrollView
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingVertical: 10,
      }}
    >
      {timelineData?.map((item, index) => (
        <TimelineItem
          key={index}
          status={item?.status || ""}
          time={item?.time}
          isLastOne={timelineData?.length - 1 === index}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
  },
  iconContainer: {
    alignItems: "center",
    marginRight: 10,
  },
  verticalLine: {
    height: 25,
    width: 2,
    borderColor: "#E0E0E0",
    marginVertical: -3,
    borderStyle: "dashed",
    borderWidth: 1,
  },
  textContainer: (isLastOne: boolean) => ({
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginTop: isLastOne ? 0 : "-5%",
    justifyContent: "space-between",
  }),
  status: {
    fontSize: 16,
    fontWeight: "bold",
  },
  time: {
    fontSize: 14,
    color: "#888888",
  },
} as any);

export default Timeline;
