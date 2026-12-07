import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  BackHandler,
  View,
  Text,
  useWindowDimensions,
} from "react-native";
import { ThemeContext, useTheme } from "@react-navigation/native";
import { Portal } from "@gorhom/portal";
import { floatToHexColor } from "../navigation/utils";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bsStyles } from "../commonStyles";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const TRANSPARENCY_ALPHA = 0.6;
const TRANSPARENCY_ALPHA_HEX = floatToHexColor(TRANSPARENCY_ALPHA);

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

  const translateY = useSharedValue(0);

  const panGesture = usePanGesture({
    onUpdate: (e) => {
      translateY.value = Math.max(e.translationY, 0);
    },
    onDeactivate: (e) => {
      if (e.absoluteY > screenHeight * 0.85 || e.velocityY > 1000) {
        translateY.value = withTiming(screenHeight, { duration: 200 });
        setTimeout(() => scheduleOnRN(onClose), 200);
      } else {
        translateY.value = withTiming(0, { duration: 200 });
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Portal>
      <ThemeContext value={theme}>
        <TouchableOpacity
          style={[styles.overlay]}
          activeOpacity={1}
          onPress={onClose}
        >
          <Animated.View
            style={[
              bsStyles.modalContainer,
              animatedStyle,
              {
                bottom: safeInsetsBottom,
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
                <Text
                  style={[
                    bsStyles.titleText,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  {title}
                </Text>
              </View>
              {children}
            </GestureDetector>
          </Animated.View>
        </TouchableOpacity>
      </ThemeContext>
    </Portal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    flex: 1,
    backgroundColor: "#000000" + TRANSPARENCY_ALPHA_HEX,
    justifyContent: "center",
    alignItems: "center",
    height: "100%",
    width: "100%",
  },
});
