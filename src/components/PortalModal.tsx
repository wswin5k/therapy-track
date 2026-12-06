import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  BackHandler,
} from "react-native";
import { ThemeContext, useTheme } from "@react-navigation/native";
import { Portal } from "@gorhom/portal";
import { applyNavigationBarTheme, floatToHexColor } from "../navigation/utils";

const TRANSPARENCY_ALPHA = 0.8;
const TRANSPARENCY_ALPHA_HEX = floatToHexColor(TRANSPARENCY_ALPHA);

interface PortalModalProps {
  children: React.ReactNode;
  visible: boolean;
  onCancel: () => void;
}

export function PortalModal({ children, visible, onCancel }: PortalModalProps) {
  const theme = useTheme();
  const colorScheme = useColorScheme();

  React.useEffect(() => {
    if (!visible) {
      return;
    }
    applyNavigationBarTheme(theme.colors.card, "dark", true);
    return () => {
      applyNavigationBarTheme(theme.colors.card, colorScheme, false);
    };
  }, [theme.colors.card, colorScheme, visible]);

  React.useEffect(() => {
    if (!visible) {
      return;
    }
    const backAction = () => {
      onCancel();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => backHandler.remove();
  }, [onCancel, visible]);

  return visible ? (
    <Portal>
      <ThemeContext value={theme}>
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={onCancel}
        >
          {children}
        </TouchableOpacity>
      </ThemeContext>
    </Portal>
  ) : (
    ""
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
