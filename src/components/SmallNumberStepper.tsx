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

function isClose(a: number, b: number) {
  return Math.abs(a - b) < 1e-5;
}

type SmallNumberStepperProps = {
  min?: number;
  max?: number;
  initialValue?: number;
  allowFractions?: boolean;
  fractionalStepsBelowZero?: boolean;
  onChange: (value: number) => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  error?: boolean;
};

export default function SmallNumberStepper({
  min = 0.1,
  max = 100,
  initialValue = 1,
  allowFractions = true,
  fractionalStepsBelowZero = true,
  onChange,
  style,
  disabled = false,
  error = false,
}: SmallNumberStepperProps) {
  const theme = useTheme();
  const [count, setCount] = React.useState<number>(initialValue);
  const [previousInitialValue, setPreviousInitialValue] =
    React.useState<number>(initialValue);

  if (initialValue !== previousInitialValue) {
    setPreviousInitialValue(initialValue);
    setCount(initialValue);
  }

  const handlePress = (type: "increment" | "decrement") => {
    let newValue = count;

    const fractionalSteps = [1.0, 0.75, 0.66, 0.5, 0.33, 0.25, 0.1];

    if (type === "increment" && count < max) {
      if (newValue >= 1 || !fractionalStepsBelowZero || !allowFractions) {
        newValue = Math.floor(count + 1.0);
      } else {
        newValue = 1;
        for (const [idx, fs] of fractionalSteps.slice(1).entries()) {
          if (count >= fs) {
            newValue = fractionalSteps[idx];
            break;
          }
        }
      }
    } else if (type === "decrement" && count > min) {
      if (newValue > 1 || !fractionalStepsBelowZero || !allowFractions) {
        newValue = Math.ceil(count - 1.0);
      } else {
        newValue = 1;
        for (const [idx, fs] of fractionalSteps.slice(1).entries()) {
          if (count > fs) {
            newValue = fractionalSteps[idx + 1];
            break;
          }
        }
      }
    }

    if (newValue !== count) {
      setCount(newValue);
      onChange(newValue);
    }
  };

  const handleChangeText = (v: string) => {
    const parsed = parseFloat(v);
    if (isFinite(parsed) && !isNaN(parsed) && min < parsed && parsed < max) {
      setCount(parsed);
      onChange(parsed);
    } else {
      setCount(1.0);
      onChange(1.0);
    }
  };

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
          isClose(count, min) && {
            opacity: 0.3,
            backgroundColor: theme.colors.background,
          },
          !disabled && SHADOW_STYLE,
          pressed && { opacity: 0.7, backgroundColor: theme.colors.border },
        ]}
      >
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>−</Text>
      </Pressable>

      <View style={[styles.valueContainer]}>
        <TextInput
          keyboardType="numeric"
          defaultValue={count.toString()}
          onChangeText={handleChangeText}
          style={[styles.valueText, { color: theme.colors.text }]}
          editable={!disabled}
        />
      </View>

      <Pressable
        onPress={() => handlePress("increment")}
        disabled={disabled}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.colors.card },
          isClose(count, max) && {
            opacity: 0.3,
            backgroundColor: theme.colors.background,
          },
          !disabled && SHADOW_STYLE,
          pressed && { opacity: 0.7, backgroundColor: theme.colors.border },
        ]}
      >
        <Text style={[styles.buttonText, { color: theme.colors.text }]}>+</Text>
      </Pressable>
    </View>
  );
}

const SHADOW_STYLE = {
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
    alignItems: "center",
  },
  valueText: {
    ...eStyles.pressableText,
    fontWeight: "500",
  },
});
