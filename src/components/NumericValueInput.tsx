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
  initialValue,
  style,
  onChange,
  disabled = false,
  error = false,
}: {
  initialValue: number;
  style?: StyleProp<ViewStyle>;
  onChange: (value: number) => void;
  disabled?: boolean;
  error?: boolean;
}) {
  const theme = useTheme();

  const [value, setValue] = React.useState<string>(initialValue.toString());
  const initialValueChanged = React.useRef(false);

  const handleChangeText = (v: string) => {
    const parsed = parseFloat(v);
    if (isFinite(parsed) && !isNaN(parsed)) {
      setValue(v);
      onChange(parsed);
    } else {
      setValue("");
      onChange(NaN);
    }
  };

  const handleClick = () => {
    if (initialValueChanged.current === false) {
      setValue("");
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
        value={value}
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
    width: 80,
    paddingHorizontal: 6,
  },
  textInput: {
    width: "100%",
  },
});
