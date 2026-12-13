import React from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { ButtonConfiguration, Dialog } from "./Dialog";
import { ERROR_BORDER_WIDTH, eStyles } from "../commonStyles";
import {
  INGREDIENT_UNIT_MAX_LENGTH,
  VALID_INGREDIENT_UNIT,
} from "../validationConstants";

interface CustomUnitDialogProps {
  onSave: (value: string) => void;
  onCancel: () => void;
}

export function CustomUnitDialog({ onSave, onCancel }: CustomUnitDialogProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [value, setValue] = React.useState<string>("");
  const [valueError, setValueError] = React.useState<boolean>(false);

  const handleSave = () => {
    const valueTrimmed = value.trim();
    if (
      valueTrimmed &&
      VALID_INGREDIENT_UNIT.test(valueTrimmed) &&
      valueTrimmed.length <= INGREDIENT_UNIT_MAX_LENGTH
    ) {
      setValueError(false);
      onSave(valueTrimmed);
    } else {
      setValueError(true);
    }
    setValue(valueTrimmed);
  };

  const handleChangeText = (text: string) => {
    setValue(text);
  };

  const buttons = [
    new ButtonConfiguration(
      t("Save"),
      handleSave,
      theme.colors.primary,
      theme.colors.textOnPrimary,
    ),
  ];

  return (
    <Dialog
      title={t("Enter Unit")}
      buttons={buttons}
      onCancel={onCancel}
      showCloseButton={true}
      enableContentScroll={false}
    >
      <View style={styles.contentContainer}>
        <View
          style={[
            eStyles.pressable,
            styles.inputContainer,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            valueError && {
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
            textAlign="center"
            onChangeText={handleChangeText}
            autoCapitalize="none"
          />
        </View>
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
  inputContainer: {
    width: 100,
    paddingHorizontal: 6,
  },
  textInput: {
    width: "100%",
  },
});
