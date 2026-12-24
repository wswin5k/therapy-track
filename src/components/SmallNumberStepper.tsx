import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  TextInput,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useTheme } from "@react-navigation/native";
import { DEFAULT_BORDER_RADIUS, eStyles } from "../commonStyles";
import { ERROR_BORDER_WIDTH } from "../commonStyles";

function isCloseOrGreater(a: number, b: number) {
  return Math.abs(a - b) < 1e-5 || b > a;
}

type SmallNumberStepperProps = {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  allowFractions?: boolean;
  fractionalStepsBelowZero?: boolean;
  allowKeyboard?: boolean;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  error?: boolean;
};

export function SmallNumberStepper({
  value,
  min,
  max,
  onChange,
  allowFractions = true,
  fractionalStepsBelowZero = true,
  allowKeyboard = true,
  style,
  disabled = false,
  error = false,
}: SmallNumberStepperProps) {
  const theme = useTheme();
  const initialValue = React.useRef<number>(value);

  const handlePress = (type: "increment" | "decrement") => {
    let newValue = isFinite(value) ? value : initialValue.current;

    const fractionalSteps = [1.0, 0.75, 0.66, 0.5, 0.33, 0.25];

    if (type === "increment" && value < max) {
      if (newValue >= 1 || !fractionalStepsBelowZero || !allowFractions) {
        newValue = Math.floor(value + 1.0);
      } else {
        newValue = 1;
        for (const [idx, fs] of fractionalSteps.slice(1).entries()) {
          if (value >= fs) {
            newValue = fractionalSteps[idx];
            break;
          }
        }
      }
    } else if (
      type === "decrement" &&
      value > fractionalSteps[fractionalSteps.length - 1]
    ) {
      if (newValue > 1 || !fractionalStepsBelowZero || !allowFractions) {
        newValue = Math.ceil(value - 1.0);
      } else {
        newValue = 1;
        for (const [idx, fs] of fractionalSteps.slice(1).entries()) {
          if (value > fs) {
            newValue = fractionalSteps[idx + 1];
            break;
          }
        }
      }
    }

    if (newValue !== value) {
      onChange(newValue);
    }
  };

  const handleChangeText = (v: string) => {
    const parsed = parseFloat(v);
    if (isFinite(parsed)) {
      onChange(parsed);
    } else {
      onChange(NaN);
    }
  };

  // number-pad should only show numbers, decimal-pad numbers and decimal
  // seprator, numeric numbers, decimal seperator and negative sign
  // some androids don't care and show always everything
  const keyboardType =
    min < 0 ? "numeric" : allowFractions ? "decimal-pad" : "number-pad";

  return (
    <View
      style={[
        styles.container,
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
      <Pressable
        onPress={() => handlePress("decrement")}
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.colors.card },
          isCloseOrGreater(value, min) && {
            opacity: DISABLED_OPACITY,
            backgroundColor: theme.colors.background,
          },
          !disabled && DISABLED_SHADOW_STYLE,
          pressed && {
            opacity: PRESSED_OPACITY,
            backgroundColor: theme.colors.border,
          },
        ]}
      >
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>−</Text>
      </Pressable>

      <View style={[styles.valueContainer]}>
        <TextInput
          keyboardType={keyboardType}
          defaultValue={isFinite(value) ? value.toString() : ""}
          onChangeText={handleChangeText}
          style={[
            styles.valueText,
            allowKeyboard && {
              textDecorationLine: "underline",
            },
            { color: theme.colors.text },
          ]}
          editable={!disabled && allowKeyboard}
        />
      </View>

      <Pressable
        onPress={() => handlePress("increment")}
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.colors.card },
          isCloseOrGreater(max, value) && {
            opacity: DISABLED_OPACITY,
            backgroundColor: theme.colors.background,
          },
          !disabled && DISABLED_SHADOW_STYLE,
          pressed && {
            opacity: PRESSED_OPACITY,
            backgroundColor: theme.colors.border,
          },
        ]}
      >
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>+</Text>
      </Pressable>
    </View>
  );
}

const DISABLED_OPACITY = 0.3;
const PRESSED_OPACITY = 0.7;

const DISABLED_SHADOW_STYLE = {
  elevation: 2,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.2,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    padding: 4,
    justifyContent: "space-between",
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: DEFAULT_BORDER_RADIUS,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 20,
    fontWeight: "500",
  },
  valueContainer: {
    minWidth: 30,
    flexShrink: 1,
    alignItems: "center",
  },
  valueText: {
    ...eStyles.pressableText,
    fontWeight: "500",
  },
});
