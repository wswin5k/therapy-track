import React from "react";
import {
  StyleSheet,
  BackHandler,
  View,
  Text,
  useWindowDimensions,
  Pressable,
} from "react-native";
import { ThemeContext, useTheme } from "@react-navigation/native";
import { Portal } from "@gorhom/portal";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bsStyles } from "../commonStyles";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const OVERLAY_OPACITY = 0.7;
const CLOSE_DURATION_MS = 250;
const OPEN_DURATION_MS = 250;

interface PortalModalProps {
  children: React.ReactNode;
  title: string;
  onClose: () => void;
}

export function BottomSheetModal({
  children,
  title,
  onClose,
}: PortalModalProps) {
  const theme = useTheme();
  const {
    bottom: safeInsetsBottom,
    left: safeInsetsLeft,
    right: safeInsetsRight,
  } = useSafeAreaInsets();

  const { height: screenHeight } = useWindowDimensions();

  React.useEffect(() => {
    const backAction = () => {
      onClose();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => backHandler.remove();
  }, [onClose]);

  // 80% - max modal height
  const estimatedModalHeight = 0.8 * screenHeight;
  const translateY = useSharedValue(estimatedModalHeight);
  const opacity = useSharedValue(0);

  const handleOpen = React.useCallback(() => {
    "worklet";
    opacity.set(withTiming(OVERLAY_OPACITY, { duration: OPEN_DURATION_MS }));
    translateY.set(withTiming(0, { duration: OPEN_DURATION_MS }));
  }, [opacity, translateY]);

  const handleClose = () => {
    "worklet";
    opacity.set(withTiming(0, { duration: CLOSE_DURATION_MS }));
    translateY.set(
      withTiming(estimatedModalHeight, {
        duration: CLOSE_DURATION_MS,
      }),
    );
    setTimeout(() => scheduleOnRN(onClose), CLOSE_DURATION_MS);
  };

  React.useEffect(() => {
    opacity.set(withTiming(OVERLAY_OPACITY, { duration: OPEN_DURATION_MS }));
    translateY.set(withTiming(0, { duration: OPEN_DURATION_MS }));
  }, [opacity, translateY]);

  const panGesture = usePanGesture({
    onUpdate: (e) => {
      translateY.set(Math.max(e.translationY, 0));
      opacity.set(
        Math.min(
          Math.max(e.translationY / estimatedModalHeight, OVERLAY_OPACITY),
          1,
        ),
      );
    },
    onDeactivate: (e) => {
      if (e.absoluteY > screenHeight * 0.85 || e.velocityY > 1000) {
        handleClose();
      } else {
        handleOpen();
      }
    },
  });

  const modalAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: translateY.get(),
      },
    ],
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
  }));

  return (
    <Portal>
      <ThemeContext value={theme}>
        <View style={styles.overlay}>
          <Animated.View
            style={[styles.overlayBackground, overlayAnimatedStyle]}
          />
          <Pressable style={styles.overlayTouchable} onPress={handleClose} />
          <Animated.View
            style={[
              bsStyles.modalContainer,
              modalAnimatedStyle,
              {
                bottom: 0,
                left: safeInsetsLeft,
                right: safeInsetsRight,
              },
              {
                borderColor: theme.colors.border,
              },
            ]}
          >
            <GestureDetector gesture={panGesture}>
              <View
                style={[
                  bsStyles.titleContainer,
                  {
                    borderBottomColor: theme.colors.border,
                    backgroundColor: theme.colors.card,
                  },
                ]}
              >
                <View
                  style={[
                    bsStyles.titleBar,
                    { backgroundColor: theme.colors.border },
                  ]}
                />
                <Text
                  style={[
                    bsStyles.titleText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {title}
                </Text>
              </View>
            </GestureDetector>
            {children}
            <View
              style={[
                { height: safeInsetsBottom },
                { backgroundColor: theme.colors.background },
              ]}
            />
          </Animated.View>
        </View>
      </ThemeContext>
    </Portal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    width: "100%",
  },
  overlayBackground: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#000000",
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFill,
  },
});
