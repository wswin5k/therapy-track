import React from "react";
import { useTranslation } from "react-i18next";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import {
  useRoute,
  useNavigation,
  useTheme,
  useFocusEffect,
} from "@react-navigation/native";
import type { MedicineWithIdParam, RootStackParamList } from "../index";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  BaseUnit,
  ActiveIngredient,
  PREDEFINED_INGREDIENT_AMOUNT_UNITS,
  IAU_MILLIGRAM,
  isWeightUnit,
} from "../../models/MedicineSchedule";
import {
  MAX_DOSAGE_AMOUNT,
  MIN_DOSAGE_AMOUNT,
  NAME_MAX_LENGTH,
  VALID_INGREDIENT_NAME,
  VALID_NAME,
} from "../../validationConstants";
import { DefaultMainContainer } from "../../components/DefaultMainContainer";
import {
  dbGetMedicines,
  dbInsertMedicine,
  dbUpdateMedicine,
} from "../../models/dbAccess";
import { SQLiteDatabase, useSQLiteContext } from "expo-sqlite";
import { DropdownPicker } from "../../components/DropdownPicker";
import { baseUnitToUnitSelectionLabel } from "../enumMappings";
import { ModalPicker } from "../../components/ModalPicker";
import {
  ERROR_BORDER_WIDTH,
  SECONDARY_PRESSABLE_HEIGHT,
} from "../../commonStyles";
import { isEqualLowerCase } from "../utils";
import { DEFAULT_BORDER_RADIUS, eStyles } from "../../commonStyles";
import { DefaultKeyboardAvoidingView } from "../../components/DefaultKeyboardAvoidingView";
import { getExistingMedicineAndAssessmentNames } from "../../models/dbRecordsService";
import { CustomUnitDialog } from "../../components/CustomUnitDialog";
import { t } from "i18next";

const CUSTOM_UNIT_LABEL = "custom";

class ActiveIngredientInfo {
  constructor(
    public index: number,
    public name: string | null = null,
    public amount: string | null = null,
    public unit: string = IAU_MILLIGRAM,
  ) {}
}

type ActiveIngedientRowProps = {
  activeIngredientInfo: ActiveIngredientInfo;
  removeCallback: () => void;
  updateCallback: (
    updates: Partial<{
      name: string | null;
      amount: string | null;
      unit: string;
    }>,
  ) => void;
  removeButton: boolean;
  openCustomIngredientUnitDialog: (index: number) => void;
  errors?: { name?: boolean; amount?: boolean; unit?: boolean };
  theme: ReactNavigation.Theme;
};

function ActiveIngredientRow({
  activeIngredientInfo,
  updateCallback,
  removeCallback,
  removeButton,
  openCustomIngredientUnitDialog,
  errors,
  theme,
}: ActiveIngedientRowProps) {
  const handleRemove = () => {
    removeCallback();
  };

  const handleIngredientUnitPicker = (unit: string) => {
    if (unit === CUSTOM_UNIT_LABEL) {
      openCustomIngredientUnitDialog(activeIngredientInfo.index);
    } else {
      updateCallback({ unit });
    }
  };

  return (
    <View style={styles.ingredientRow}>
      <View style={{ flex: 2.3 }}>
        <TextInput
          onChangeText={(text: string) => {
            updateCallback({ name: text });
          }}
          style={[
            styles.ingredientNameInput,
            {
              borderColor: theme.colors.border,
              color: theme.colors.text,
              backgroundColor: theme.colors.surface,
            },
            errors?.name
              ? {
                  borderColor: theme.colors.error,
                  borderWidth: ERROR_BORDER_WIDTH,
                }
              : {},
          ]}
          placeholder="Name"
          placeholderTextColor={theme.colors.textTertiary}
          value={activeIngredientInfo.name ?? ""}
          autoCapitalize="none"
        />
      </View>
      <View style={{ flex: 0.9 }}>
        <TextInput
          onChangeText={(amountStr: string) => {
            updateCallback({
              amount: amountStr,
            });
          }}
          style={[
            styles.ingredientAmountInput,
            {
              borderColor: theme.colors.border,
              color: theme.colors.text,
              backgroundColor: theme.colors.surface,
            },
            errors?.amount
              ? {
                  borderColor: theme.colors.error,
                  borderWidth: ERROR_BORDER_WIDTH,
                }
              : {},
          ]}
          placeholder="Qty"
          placeholderTextColor={theme.colors.textTertiary}
          keyboardType="decimal-pad"
          value={activeIngredientInfo.amount ?? ""}
        />
      </View>
      <View style={{ flex: 1.2 }}>
        <DropdownPicker
          options={[...PREDEFINED_INGREDIENT_AMOUNT_UNITS, CUSTOM_UNIT_LABEL]}
          value={activeIngredientInfo.unit ?? IAU_MILLIGRAM}
          onValueChange={handleIngredientUnitPicker}
          getLabel={(label) => (label === CUSTOM_UNIT_LABEL ? "..." : label)}
          placeholder={t("Unit")}
          pressableStyle={{
            ...styles.ingredientPickerContainer,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
          }}
          pressableTextStyle={styles.ingredientPickerText}
          error={errors?.unit}
        />
      </View>
      {removeButton ? (
        <TouchableOpacity onPress={handleRemove} style={styles.removeButton}>
          <Text style={[styles.removeButtonText, { color: theme.colors.text }]}>
            ✕
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.removeButtonPlaceholder} />
      )}
    </View>
  );
}

const WEIGHT_UNIT_TOKEN = "<weight unit>";

function getUnitType(unit: string): string {
  return isWeightUnit(unit) ? WEIGHT_UNIT_TOKEN : unit;
}

async function getActiveIngredientLabelToUnitMap(
  db: SQLiteDatabase,
  currentMedicineId: number | null,
): Promise<Map<string, string>> {
  const medicines = await dbGetMedicines(db);

  const activeIngredientNames: Map<string, string> = new Map();

  for (const m of medicines) {
    if (currentMedicineId !== null && m.dbId === currentMedicineId) {
      continue;
    }
    for (const ai of m.activeIngredients) {
      activeIngredientNames.set(ai.name, getUnitType(ai.unit));
    }
  }
  return activeIngredientNames;
}

interface MedicineValidated {
  name: string;
  baseUnit: BaseUnit;
  activeIngredients: ActiveIngredient[];
}

type EditMedicineScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "EditMedicineScreen"
>;

export function EditMedicineScreen() {
  const { t } = useTranslation();
  const route = useRoute();
  const db = useSQLiteContext();
  const navigation = useNavigation<EditMedicineScreenNavigationProp>();
  const theme = useTheme();

  const [medicineId, setMedicineId] = React.useState<number | null>(null);
  const [name, setName] = React.useState("");
  const [baseUnit, setBaseUnit] = React.useState<BaseUnit | null>(null);

  // when modyfing a medicine we don't want to check for duplicate names
  const [initialName, setInitialName] = React.useState<string | null>(null);
  const [nameError, setNameError] = React.useState(false);
  const [baseUnitError, setBaseUnitError] = React.useState(false);
  const [ingredientErrors, setIngredientErrors] = React.useState<
    Record<number, { name?: boolean; amount?: boolean; unit?: boolean }>
  >({});

  const activeIngredientCounterRef = React.useRef<number>(1);
  const [activeIngredientInfos, setActiveIngredientInfos] = React.useState<
    ActiveIngredientInfo[]
  >([]);

  const [existingNames, setExistingNames] = React.useState<string[]>([]);
  const existingIngredientsToUnitMapRef = React.useRef<Map<string, string>>(
    new Map(),
  );

  const [customIngredientUnitDialog, setCustomIngredientUnitDialog] =
    React.useState<number | null>(null);

  const loadMedicineNames = React.useCallback(async () => {
    const existingNames = await getExistingMedicineAndAssessmentNames(db);
    setExistingNames(existingNames);
  }, [db]);

  const loadIngredientUnits = React.useCallback(async () => {
    existingIngredientsToUnitMapRef.current =
      await getActiveIngredientLabelToUnitMap(db, medicineId);
  }, [db, medicineId]);

  const [mode, setMode] = React.useState<
    "save-and-go-back" | "schedule" | "one-time"
  >("save-and-go-back");

  useFocusEffect(
    React.useCallback(() => {
      const params = route.params as {
        mode: "save-and-go-back" | "schedule" | "one-time";
        medicine?: MedicineWithIdParam;
      };
      setMode(params.mode);
      const medicineInit = params.medicine;
      if (medicineInit) {
        setMedicineId(medicineInit.dbId);
        setName(medicineInit.name);
        setInitialName(medicineInit.name);
        setBaseUnit(medicineInit.baseUnit);

        setActiveIngredientInfos(
          medicineInit.activeIngredients.map(
            (ai, idx) =>
              new ActiveIngredientInfo(
                idx,
                ai.name,
                ai.amount.toString(),
                ai.unit,
              ),
          ),
        );
        activeIngredientCounterRef.current =
          medicineInit.activeIngredients.length;
      } else {
        setActiveIngredientInfos([new ActiveIngredientInfo(0)]);
        activeIngredientCounterRef.current = 1;
      }

      loadMedicineNames();
      loadIngredientUnits();
    }, [route.params, loadMedicineNames, loadIngredientUnits]),
  );

  const validate = (
    nameIsOkWhenNotChanged: boolean = false,
  ): MedicineValidated | null => {
    let medicineValidated = true;

    const nameValidated = name.trim();
    const nameSameAsInitial = isEqualLowerCase(nameValidated, initialName);
    if (
      nameValidated &&
      ((nameValidated.length <= NAME_MAX_LENGTH &&
        !existingNames.includes(nameValidated.toLowerCase()) &&
        VALID_NAME.test(nameValidated)) ||
        (nameIsOkWhenNotChanged && nameSameAsInitial))
    ) {
      setNameError(false);
    } else {
      setNameError(true);
      medicineValidated = false;
    }

    if (baseUnit) {
      setBaseUnitError(false);
    } else {
      setBaseUnitError(true);
      medicineValidated = false;
    }

    let activeIngredients: ActiveIngredient[] = [];

    const newIngredientErrors: Record<
      number,
      { name?: boolean; amount?: boolean; unit?: boolean }
    > = {};
    activeIngredientInfos.forEach((ing) => {
      const errors: { name?: boolean; amount?: boolean; unit?: boolean } = {};
      const ingNameTrimmed = ing.name && ing.name.trim();
      if (
        !ingNameTrimmed ||
        !VALID_INGREDIENT_NAME.test(ingNameTrimmed) ||
        ingNameTrimmed.length > NAME_MAX_LENGTH
      ) {
        errors.name = true;
        medicineValidated = false;
      }
      if (ing.amount === null) {
        errors.amount = true;
        medicineValidated = false;
      } else {
        const amountNumber = parseFloat(ing.amount);
        if (
          !isFinite(amountNumber) ||
          amountNumber < MIN_DOSAGE_AMOUNT ||
          amountNumber > MAX_DOSAGE_AMOUNT
        ) {
          errors.amount = true;
          medicineValidated = false;
        }
      }
      if (ingNameTrimmed) {
        const existingIngredientUnit =
          existingIngredientsToUnitMapRef.current.get(ingNameTrimmed);
        if (
          existingIngredientUnit !== undefined &&
          existingIngredientUnit !== getUnitType(ing.unit)
        ) {
          errors.unit = true;
          medicineValidated = false;
        }
      }

      if (Object.keys(errors).length > 0) {
        newIngredientErrors[ing.index] = errors;
      }
    });
    setIngredientErrors(newIngredientErrors);
    if (Object.keys(newIngredientErrors).length === 0) {
      activeIngredients = activeIngredientInfos
        .filter((ing) => ing.name && ing.amount && ing.unit)
        .map(
          (ing) =>
            new ActiveIngredient(
              ing.name!.trim(),
              parseFloat(ing.amount!),
              ing.unit!,
            ),
        );
    } else {
      medicineValidated = false;
    }

    if (medicineValidated && baseUnit && activeIngredients) {
      return {
        name,
        baseUnit,
        activeIngredients,
      };
    }
    return null;
  };

  const handleSave = async () => {
    if (mode === "schedule") {
      const medicineValidated = validate();
      if (!medicineValidated) {
        return;
      }
      navigation.navigate("EditMedicineScheduleScreen", {
        medicine: medicineValidated,
      });
    } else if (mode === "one-time") {
      const medicineValidated = validate();
      if (!medicineValidated) {
        return;
      }
      navigation.navigate("EditSingleDosageScreen", {
        medicine: medicineValidated,
      });
    } else {
      // if (mode === "save-and-go-back") {
      const medicineValidated = validate(true);
      if (!medicineValidated) {
        return;
      }
      if (medicineId !== null) {
        await dbUpdateMedicine(db, { dbId: medicineId, ...medicineValidated });
      } else {
        await dbInsertMedicine(db, medicineValidated);
      }
      navigation.goBack();
    }
  };

  const handleAddActiveIngredient = () => {
    setActiveIngredientInfos((current) => [
      ...current,
      new ActiveIngredientInfo(activeIngredientCounterRef.current),
    ]);
    activeIngredientCounterRef.current += 1;
  };

  const handleRemoveActiveIngredient = (elementKey: number) => {
    return () => {
      setActiveIngredientInfos((current) =>
        current.filter((ing) => ing.index !== elementKey),
      );
    };
  };

  const updateActiveIngredient = (
    index: number,
    updates: Partial<{
      name: string | null;
      amount: string | null;
      unit: string;
    }>,
  ) => {
    setActiveIngredientInfos((current) =>
      current.map((ing) =>
        ing.index === index ? { ...ing, ...updates } : ing,
      ),
    );
  };

  const handleCustomIngredientUnitSave = (value: string) => {
    // always not null, if it's null there wouldn't be a dialog
    if (customIngredientUnitDialog !== null) {
      updateActiveIngredient(customIngredientUnitDialog, { unit: value });
      setCustomIngredientUnitDialog(null);
    }
  };

  return (
    <DefaultMainContainer>
      {customIngredientUnitDialog !== null && (
        <CustomUnitDialog
          onSave={handleCustomIngredientUnitSave}
          onCancel={() => setCustomIngredientUnitDialog(null)}
        />
      )}
      <DefaultKeyboardAvoidingView>
        <ScrollView
          style={eStyles.mainScrollContainer}
          contentContainerStyle={eStyles.mainScrollContentContainer}
        >
          <View style={[styles.rowContainer]}>
            <TextInput
              placeholder="Medicine Name"
              placeholderTextColor={theme.colors.textTertiary}
              style={[
                eStyles.fullWidthTextInputPressable,
                {
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                  backgroundColor: theme.colors.surface,
                },
                nameError
                  ? {
                      borderColor: theme.colors.error,
                      borderWidth: ERROR_BORDER_WIDTH,
                    }
                  : {},
              ]}
              onChangeText={(text: string) => {
                setName(text);
              }}
              value={name}
            />
          </View>
          <View style={styles.rowContainer}>
            <ModalPicker
              values={Object.values(BaseUnit)}
              selectedValue={baseUnit}
              onValueChange={(value) => {
                setBaseUnit(value);
              }}
              getLabel={baseUnitToUnitSelectionLabel}
              placeholder="Select base unit"
              pressableStyle={eStyles.fullWidthPickerPressable}
              error={baseUnitError}
            />
          </View>

          <View style={styles.rowActiveIngredientsHeader}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("Active ingredients per base unit")}
            </Text>
          </View>

          <View>
            {activeIngredientInfos.map((ing) => (
              <ActiveIngredientRow
                key={ing.index}
                activeIngredientInfo={ing}
                updateCallback={(updates) =>
                  updateActiveIngredient(ing.index, updates)
                }
                removeCallback={handleRemoveActiveIngredient(ing.index)}
                removeButton={activeIngredientInfos.length === 1 ? false : true}
                openCustomIngredientUnitDialog={setCustomIngredientUnitDialog}
                errors={ingredientErrors[ing.index]}
                theme={theme}
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={handleAddActiveIngredient}
            style={[styles.addButton, { borderColor: theme.colors.primary }]}
          >
            <Text
              style={[styles.addButtonText, { color: theme.colors.primary }]}
            >
              {"+ " + t("Add Ingredient")}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </DefaultKeyboardAvoidingView>

      <View style={[eStyles.footer, { borderTopColor: theme.colors.border }]}>
        <TouchableOpacity
          onPress={handleSave}
          style={[
            eStyles.nextButton,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          <Text
            style={[
              eStyles.nextButtonText,
              { color: theme.colors.textOnPrimary },
            ]}
          >
            {mode === "save-and-go-back" ? "Save" : "Next"}
          </Text>
        </TouchableOpacity>
      </View>
    </DefaultMainContainer>
  );
}

const ING_HEIGHT: number = SECONDARY_PRESSABLE_HEIGHT;
const ING_FONT_SIZE: number = 17;

const styles = StyleSheet.create({
  rowContainer: {
    marginBottom: 28,
  },
  rowActiveIngredientsHeader: {
    marginBottom: 12,
  },
  ingredientRow: {
    height: ING_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
  },
  ingredientNameInput: {
    height: ING_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: 8,
    fontSize: ING_FONT_SIZE,
    width: "100%",
  },
  ingredientAmountInput: {
    height: ING_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: 8,
    fontSize: ING_FONT_SIZE,
    width: "100%",
    textAlign: "right",
  },
  ingredientPickerContainer: {
    height: ING_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: 10,
  },
  ingredientPickerText: {
    fontSize: ING_FONT_SIZE,
  },
  removeButton: {
    width: 20,
    height: ING_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  removeButtonPlaceholder: {
    width: 20,
  },
  removeButtonText: {
    fontSize: 20,
    fontWeight: "bold",
  },
  addButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    borderStyle: "dashed",
    alignItems: "center",
    marginRight: 30,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
