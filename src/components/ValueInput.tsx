import {
  ValueType,
  NumericValueDomain,
  SelectValueDomain,
  TextValueDomain,
  ValueDomain,
  NumericInputType,
} from "../models/AssessmentSchedule";
import { AssessmentValue } from "../models/Records";
import { SmallNumberStepper } from "./SmallNumberStepper";
import {
  ERROR_BORDER_WIDTH,
  eStyles,
  PRESSABLE_HEIGHT,
  TERTIARY_PRESSABLE_HEIGHT,
} from "../commonStyles";
import { useTheme } from "@react-navigation/native";
import {
  TouchableOpacity,
  View,
  Text,
  TextInput,
  Switch,
  StyleSheet,
  ScrollView,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import React from "react";
import { DEFAULT_BORDER_RADIUS } from "../commonStyles";
import { NumericKeyboardInput } from "./NumericValueInput";

export function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

export function isTextValueAndInvalid(
  value: AssessmentValue,
  valueDomain: ValueDomain,
): boolean {
  return (
    valueDomain !== null &&
    valueDomain instanceof TextValueDomain &&
    value !== null &&
    typeof value === "string" &&
    value.length > valueDomain.max_characters
  );
}

export function isNumericValueAndInvalid(
  value: AssessmentValue,
  valueDomain: ValueDomain,
) {
  return (
    valueDomain !== null &&
    valueDomain instanceof NumericValueDomain &&
    value !== null &&
    typeof value === "number" &&
    (!isFinite(value) || value < valueDomain.min || value > valueDomain.max)
  );
}

export function getDefaultValue(
  assessementType: ValueType,
  valueDomain: ValueDomain,
): AssessmentValue {
  switch (assessementType) {
    case ValueType.Numeric:
      return valueDomain instanceof NumericValueDomain ? valueDomain.min : 0;
    case ValueType.Boolean:
      return false;
    case ValueType.Text:
      return "";
    case ValueType.SingleSelect:
    case ValueType.MultiSelect:
      return [];
  }
}

export function ValueInput({
  type,
  value,
  valueDomain,
  handleValueChange,
  valueError,
  numberStepperAllowFractions = false,
}: {
  type: ValueType;
  value: AssessmentValue | null;
  valueDomain: ValueDomain;
  handleValueChange: (value: AssessmentValue) => void;
  valueError: boolean;
  numberStepperAllowFractions?: boolean;
}) {
  const theme = useTheme();

  const [textInputLength, setTextInputLegth] = React.useState<number>(
    valueDomain &&
      valueDomain instanceof TextValueDomain &&
      value !== null &&
      typeof value === "string"
      ? value.length
      : 0,
  );

  const renderNumericInput = (
    value: number,
    valueDomain: NumericValueDomain,
  ) => {
    return (
      <View style={styles.numericInput}>
        {valueDomain.inputType === NumericInputType.Stepper ? (
          <SmallNumberStepper
            value={value}
            min={valueDomain.min}
            max={valueDomain.max}
            onChange={handleValueChange}
            fractionalStepsBelowZero={numberStepperAllowFractions}
            allowFractions={true}
            allowKeyboard={true}
            error={valueError}
          />
        ) : (
          <NumericKeyboardInput
            initialValue={value}
            onChange={handleValueChange}
            error={valueError}
          />
        )}
      </View>
    );
  };

  const renderBooleanInput = (value: boolean) => {
    return (
      <Switch
        style={[eStyles.switchPressable]}
        value={value}
        onValueChange={handleValueChange}
        trackColor={{
          false: theme.colors.border,
          true: theme.colors.primary,
        }}
        thumbColor={theme.colors.surface}
      />
    );
  };

  const renderTextInput = (value: string, valueDomain: TextValueDomain) => {
    const handleChangeText = (text: string) => {
      {
        setTextInputLegth(text.length);
        handleValueChange(text);
      }
    };
    return (
      <View style={styles.textInputContainer}>
        <TextInput
          defaultValue={value}
          onChangeText={handleChangeText}
          multiline={true}
          style={[
            styles.textInput,
            {
              color: theme.colors.text,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
            valueError && {
              borderColor: theme.colors.error,
              borderWidth: ERROR_BORDER_WIDTH,
            },
          ]}
        />
        <Text
          style={[
            styles.textInputLenght,
            { color: valueError ? theme.colors.error : theme.colors.text },
          ]}
        >
          {textInputLength > 0.875 * valueDomain.max_characters
            ? `${textInputLength}/${valueDomain.max_characters}`
            : " "}
        </Text>
      </View>
    );
  };

  const renderSelectInput = (
    value: string[],
    valueDomain: SelectValueDomain,
  ) => {
    let options: string[] = [];
    if (value && isStringArray(value)) {
      options = value;
    }

    return (
      <ScrollView
        nestedScrollEnabled={true}
        persistentScrollbar={true}
        style={[
          styles.selectInputContainer,
          {
            borderColor: theme.colors.border,
          },
        ]}
      >
        {valueDomain.values.map((v, idx) => {
          const isSelected = options.includes(v);
          return (
            <TouchableOpacity
              key={idx}
              style={[
                styles.selectInputRow,
                {
                  borderColor: theme.colors.border,
                },
                isSelected
                  ? {
                      backgroundColor: theme.colors.primary + "50",
                    }
                  : {
                      backgroundColor: theme.colors.surface,
                    },
              ]}
              onPress={() => {
                if (options.includes(v)) {
                  handleValueChange(options.filter((el) => el !== v));
                } else {
                  if (type === ValueType.SingleSelect) {
                    handleValueChange([v]);
                  } else {
                    handleValueChange([v, ...options]);
                  }
                }
              }}
            >
              <Text
                style={[
                  styles.selectInputText,
                  {
                    color: theme.colors.text,
                  },
                ]}
                numberOfLines={1}
              >
                {v}
              </Text>
              {isSelected && (
                <Ionicons
                  style={[
                    styles.selectInputCheckmark,
                    { color: theme.colors.primary },
                  ]}
                  name="checkmark-sharp"
                ></Ionicons>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  let renderInput = () => <Text>Wrong assessment type</Text>;

  switch (type) {
    case ValueType.Numeric:
      if (
        valueDomain &&
        valueDomain instanceof NumericValueDomain &&
        value !== null &&
        typeof value === "number"
      ) {
        renderInput = () => renderNumericInput(value, valueDomain);
      }
      break;
    case ValueType.Boolean:
      if (value !== null && typeof value === "boolean") {
        renderInput = () => renderBooleanInput(value);
      }
      break;
    case ValueType.Text:
      if (
        valueDomain &&
        valueDomain instanceof TextValueDomain &&
        value !== null &&
        typeof value === "string"
      ) {
        renderInput = () => renderTextInput(value, valueDomain);
      }
      break;
    case ValueType.SingleSelect:
    case ValueType.MultiSelect:
      if (
        valueDomain &&
        valueDomain instanceof SelectValueDomain &&
        value !== null &&
        isStringArray(value)
      ) {
        renderInput = () => renderSelectInput(value, valueDomain);
      }
  }
  return renderInput();
}

const styles = StyleSheet.create({
  selectInputContainer: {
    width: "90%",
    alignSelf: "center",
  },
  selectInputRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: TERTIARY_PRESSABLE_HEIGHT,
    paddingLeft: 16,
    paddingRight: 10,
    width: "94%",
    alignSelf: "center",
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    marginBottom: 5,
    marginHorizontal: 8,
  },
  selectInputText: {
    fontSize: 16,
    flexShrink: 1,
  },
  selectInputCheckmark: {
    fontSize: 22,
  },
  numericInput: {
    height: PRESSABLE_HEIGHT,
    maxWidth: 150,
    justifyContent: "center",
    alignItems: "center",
  },
  textInputContainer: {
    width: "100%",
    height: 145,
    flexShrink: 1,
    justifyContent: "center",
    alignSelf: "center",
    flexDirection: "column",
  },
  textInput: {
    textAlignVertical: "top",
    borderWidth: 1,
    fontSize: 17,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingVertical: 8,
    paddingHorizontal: 8,
    width: "100%",
    flex: 1,
    justifyContent: "center",
    alignSelf: "center",
    flexDirection: "row",
  },
  textInputLenght: {
    alignSelf: "flex-end",
    margin: 2,
  },
});
