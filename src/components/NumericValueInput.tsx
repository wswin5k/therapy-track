import { useTheme } from "@react-navigation/native";
import { ERROR_BORDER_WIDTH, eStyles } from "../commonStyles";
import {
  TextInput,
  View,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import React from "react";

export function NumericKeyboardInput({
  value,
  style,
  onChange,
  disabled = false,
  error = false,
}: {
  value: number;
  style?: StyleProp<ViewStyle>;
  onChange: (value: number) => void;
  disabled?: boolean;
  error?: boolean;
}) {
  const theme = useTheme();

  const initialValueChanged = React.useRef(false);

  const handleChangeText = (v: string) => {
    const parsed = parseFloat(v);
    if (isFinite(parsed)) {
      onChange(parsed);
    } else {
      onChange(NaN);
    }
  };

  const handleClick = () => {
    if (initialValueChanged.current === false) {
      onChange(NaN);
      initialValueChanged.current = true;
    }
  };

  return (
    <View
      style={[
        eStyles.pressable,
        styles.inputContainer,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
        style,
        error && {
          borderColor: theme.colors.error,
          borderWidth: ERROR_BORDER_WIDTH,
        },
      ]}
    >
      <TextInput
        style={[
          eStyles.pressableText,
          styles.textInput,
          { color: theme.colors.text },
        ]}
        defaultValue={isFinite(value) ? value.toString() : ""}
        textAlign="center"
        editable={!disabled}
        keyboardType="numeric"
        onChangeText={handleChangeText}
        onPress={handleClick}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    paddingHorizontal: 6,
  },
  textInput: {
    minWidth: 80,
  },
});
