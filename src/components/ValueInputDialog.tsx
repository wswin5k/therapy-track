import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import { ValueType, ValueDomain } from "../models/AssessmentSchedule";
import { useTranslation } from "react-i18next";
import { AssessmentValue } from "../models/Records";
import {
  ValueInput,
  getDefaultValue,
  isNumericValueAndInvalid,
  isTextValueAndInvalid,
} from "./ValueInput";
import { ButtonConfiguration, Dialog } from "./Dialog";

interface ValueInputDialogProps {
  title: string;
  valueType: ValueType;
  initialValue: AssessmentValue | null;
  valueDomain: ValueDomain;
  onSave: (value: AssessmentValue) => void;
  onCancel: () => void;
  onClear: (() => void) | null;
  numberStepperAllowFractions?: boolean;
}

export function ValueInputDialog({
  title,
  valueType,
  initialValue,
  valueDomain,
  onSave,
  onCancel,
  onClear,
  numberStepperAllowFractions = false,
}: ValueInputDialogProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [value, setValue] = React.useState<AssessmentValue | null>(
    initialValue !== null
      ? initialValue
      : getDefaultValue(valueType, valueDomain),
  );
  const [valueError, setValueError] = React.useState<boolean>(false);

  const handleSave = () => {
    if (value !== null) {
      if (isTextValueAndInvalid(value, valueDomain)) {
        setValueError(true);
      } else if (isNumericValueAndInvalid(value, valueDomain)) {
        setValueError(true);
      } else {
        onSave(value);
      }
    } else {
      setValueError(true);
    }
  };

  const buttons = [
    new ButtonConfiguration(
      t("Save"),
      handleSave,
      theme.colors.primary,
      theme.colors.textOnPrimary,
    ),
  ];

  if (initialValue !== null && onClear !== null) {
    buttons.unshift(
      new ButtonConfiguration(
        t("Clear"),
        onClear,
        theme.colors.surface,
        theme.colors.primary,
        theme.colors.primary,
      ),
    );
  }

  return (
    <Dialog
      title={title}
      buttons={buttons}
      onCancel={onCancel}
      showCloseButton={true}
      enableContentScroll={false}
    >
      <View style={styles.contentContainer}>
        <ValueInput
          value={value}
          type={valueType}
          handleValueChange={setValue}
          valueDomain={valueDomain}
          valueError={valueError}
          numberStepperAllowFractions={numberStepperAllowFractions}
        />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    width: "90%",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
});
