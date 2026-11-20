import React, { useCallback } from "react";
import { Dimensions, StyleSheet } from "react-native";
import {
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolate,
  interpolateColor,
} from "react-native-reanimated";
import Icon, { IconType } from "react-native-dynamic-vector-icons";
import TextWrapper from "@shared-components/TextWrapper/TextWrapper";
import fonts from "@fonts";
import { responsiveStyles } from "utils/responsiveness/responsive";
import { useLanguageStore } from "utils/context/languageContext/LanguageContext";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SWIPE_TRACK_WIDTH = SCREEN_WIDTH - 60;
const THUMB_SIZE = 54;
const SWIPE_THRESHOLD = SWIPE_TRACK_WIDTH - THUMB_SIZE - 10;

interface SwipeToActionProps {
  label?: string;
  onSwipeComplete: () => void;
  isLoading?: boolean;
}

const SwipeToAction: React.FC<SwipeToActionProps> = ({
  label,
  onSwipeComplete,
  isLoading = false,
}) => {
  const isRTL = useLanguageStore((s) => s.isRTL);
  const isRTLShared = useSharedValue(isRTL);
  const translateX = useSharedValue(0);

  const onComplete = useCallback(() => {
    onSwipeComplete();
  }, [onSwipeComplete]);

  const gestureHandler = useAnimatedGestureHandler<
    PanGestureHandlerGestureEvent,
    { startX: number }
  >({
    onStart: (_, ctx) => {
      ctx.startX = translateX.value;
    },
    onActive: (event, ctx) => {
      const newValue = ctx.startX + event.translationX;
      if (isRTLShared.value) {
        // RTL: thumb moves from right to left (negative translateX)
        translateX.value = Math.max(
          Math.min(newValue, 0),
          -(SWIPE_TRACK_WIDTH - THUMB_SIZE),
        );
      } else {
        // LTR: thumb moves from left to right (positive translateX)
        translateX.value = Math.min(
          Math.max(newValue, 0),
          SWIPE_TRACK_WIDTH - THUMB_SIZE,
        );
      }
    },
    onEnd: () => {
      if (isRTLShared.value) {
        if (translateX.value <= -SWIPE_THRESHOLD) {
          translateX.value = withSpring(-(SWIPE_TRACK_WIDTH - THUMB_SIZE));
          runOnJS(onComplete)();
        } else {
          translateX.value = withSpring(0);
        }
      } else {
        if (translateX.value >= SWIPE_THRESHOLD) {
          translateX.value = withSpring(SWIPE_TRACK_WIDTH - THUMB_SIZE);
          runOnJS(onComplete)();
        } else {
          translateX.value = withSpring(0);
        }
      }
    },
  });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD * 0.5],
      [1, 0],
      Extrapolate.CLAMP,
    ),
  }));

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      Math.abs(translateX.value),
      [0, SWIPE_THRESHOLD],
      ["#E8EDF5", "#D4EDDA"],
    ),
  }));

  const swipeIconName = isRTL ? "arrowleft" : "arrowright";

  return (
    <Animated.View style={[styles.track, trackStyle]}>
      <Animated.View style={[styles.textContainer, textStyle]}>
        <TextWrapper
          fontFamily={fonts.poppins.semiBold}
          color="#002788"
          style={{ fontSize: responsiveStyles.fontSize(13) }}
        >
          {label}
        </TextWrapper>
      </Animated.View>
      <PanGestureHandler onGestureEvent={gestureHandler} enabled={!isLoading}>
        <Animated.View style={[styles.thumb, thumbStyle]}>
          <Icon
            name={swipeIconName}
            type={IconType.AntDesign}
            size={responsiveStyles.scaleSize(22)}
            color="#fff"
          />
        </Animated.View>
      </PanGestureHandler>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  track: {
    width: SWIPE_TRACK_WIDTH,
    height: 58,
    borderRadius: 30,
    justifyContent: "center",
    alignSelf: "center",
    marginVertical: 16,
  },
  textContainer: {
    position: "absolute",
    alignSelf: "center",
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: "#002788",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 2,
    alignSelf: "flex-start",
  },
});

export default SwipeToAction;
