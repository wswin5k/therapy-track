import {
  KeyboardAvoidingView,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { useContext } from "react";
import { HeaderHeightContext } from "@react-navigation/elements";

const DEFAULT_ADDITIONAL_OFFSET = 10;

export function useSafeHeaderHeight() {
  return useContext(HeaderHeightContext) ?? 0;
}

export function DefaultKeyboardAvoidingView({
  children,
  additionalOffset = DEFAULT_ADDITIONAL_OFFSET,
  style,
}: {
  children: React.ReactNode;
  additionalOffset?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const headerHeight = useSafeHeaderHeight() + additionalOffset;

  return (
    <KeyboardAvoidingView
      style={style !== undefined ? style : styles.mainContainer}
      keyboardVerticalOffset={headerHeight}
      behavior="padding"
    >
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
});
