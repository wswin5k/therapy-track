import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  Pressable,
} from "react-native";
import {
  useRoute,
  useNavigation,
  useTheme,
  useFocusEffect,
} from "@react-navigation/native";
import type { AssessmentWithIdParam, RootStackParamList } from "../index";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  NAME_MAX_LENGTH,
  NUMERIC_MAX,
  NUMERIC_MIN,
  SELECT_VALUE_MAX_LENGTH,
  TEXT_MAX_LENGTH,
  VALID_NAME,
} from "../../validationConstants";
import { DefaultMainContainer } from "../../components/DefaultMainContainer";
import { assessmentTypeToDisplayForm } from "../enumMappings";
import {
  ValueType,
  NumericValueDomain,
  SelectValueDomain,
  TextValueDomain,
  ValueDomain,
  NumericInputType,
} from "../../models/AssessmentSchedule";
import { ModalPicker } from "../../components/ModalPicker";
import { useSQLiteContext } from "expo-sqlite";
import { dbInsertAssessment, dbUpdateAssessment } from "../../models/dbAccess";
import { DISABLED_OPACITY, ERROR_BORDER_WIDTH } from "../../commonStyles";
import { useTranslation } from "react-i18next";
import { SmallNumberStepper } from "../../components/SmallNumberStepper";
import { isEqualLowerCase } from "../utils";
import {
  DEFAULT_BORDER_RADIUS,
  eStyles,
  PRESSABLE_HEIGHT,
} from "../../commonStyles";
import { DefaultKeyboardAvoidingView } from "../../components/DefaultKeyboardAvoidingView";
import { getExistingMedicineAndAssessmentNames } from "../../models/dbRecordsService";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import { NumericKeyboardInput } from "../../components/NumericValueInput";

const DEFAULT_NUMERIC_MAX = 10;
const DEFAULT_NUMERIC_MIN = 0;

export function getDefaultValueDomain(type: ValueType): ValueDomain | null {
  switch (type) {
    case ValueType.Text:
      return new TextValueDomain(TEXT_MAX_LENGTH);
    case ValueType.Numeric:
      return new NumericValueDomain(
        NUMERIC_MIN,
        NUMERIC_MAX,
        false,
        NumericInputType.Keypad,
      );
    case ValueType.SingleSelect:
    case ValueType.MultiSelect:
      return new SelectValueDomain(["", ""]);
    default:
      return null;
  }
}

function NumericValueDomainConfiguration({
  referenceValueDomain,
  valueDomain,
  setValueDomain,
  numericValueDomainErrors,
}: {
  referenceValueDomain: NumericValueDomain | null;
  valueDomain: NumericValueDomain;
  setValueDomain: (
    value: ValueDomain | ((prev: ValueDomain) => ValueDomain),
  ) => void;
  numericValueDomainErrors: { minimum: boolean; maximum: boolean };
}) {
  const INACTIVE_OPACITY = 0.7;
  const { t } = useTranslation();
  const theme = useTheme();

  const setValueDomainTypesafeWrapper = (
    prev: ValueDomain,
    callback: (validPrev: NumericValueDomain) => NumericValueDomain,
  ) => {
    if (prev && prev instanceof NumericValueDomain) {
      return callback(prev);
    } else {
      console.warn("Wrong Value Domain", prev);
      return prev;
    }
  };

  const handleUpdateMaximum = (value: number) => {
    setValueDomain((prev) => {
      return setValueDomainTypesafeWrapper(
        prev,
        (validPrev) =>
          new NumericValueDomain(
            validPrev.min,
            value,
            true,
            validPrev.inputType,
          ),
      );
    });
  };
  const handleUpdateMinimum = (value: number) => {
    setValueDomain((prev) => {
      return setValueDomainTypesafeWrapper(
        prev,
        (validPrev) =>
          new NumericValueDomain(
            value,
            validPrev.max,
            true,
            validPrev.inputType,
          ),
      );
    });
  };

  const handleRangeSelectionToggle = (value: boolean) => {
    setValueDomain((prev) => {
      return setValueDomainTypesafeWrapper(prev, (validPrev) => {
        if (value === true) {
          if (referenceValueDomain && referenceValueDomain.areLimitsSet) {
            return new NumericValueDomain(
              referenceValueDomain.min,
              referenceValueDomain.max,
              true,
              validPrev.inputType,
            );
          } else {
            return new NumericValueDomain(
              DEFAULT_NUMERIC_MIN,
              DEFAULT_NUMERIC_MAX,
              true,
              validPrev.inputType,
            );
          }
        } else {
          return new NumericValueDomain(
            NUMERIC_MIN,
            NUMERIC_MAX,
            false,
            validPrev.inputType,
          );
        }
      });
    });
  };

  const handelInputTypeChange = (value: NumericInputType) => {
    setValueDomain((prev) => {
      return setValueDomainTypesafeWrapper(
        prev,
        (validPrev) =>
          new NumericValueDomain(
            validPrev.min,
            validPrev.max,
            validPrev.areLimitsSet,
            value,
          ),
      );
    });
  };

  const renderRadioButton = (type: NumericInputType) => {
    return (
      <Ionicons
        name={
          valueDomain.inputType === type
            ? "radio-button-on-outline"
            : "radio-button-off"
        }
        style={[eStyles.radioButton, { color: theme.colors.text }]}
      />
    );
  };

  return (
    <View>
      <View style={styles.rowNumericLabelContainer}>
        <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
          {t("Input type")}
        </Text>
      </View>
      <View style={styles.rowNumericContainer}>
        <Pressable
          style={[
            styles.columnNumericTypeOption,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            {
              opacity:
                valueDomain.inputType === NumericInputType.Keypad
                  ? 1.0
                  : INACTIVE_OPACITY,
            },
          ]}
          onPress={() => handelInputTypeChange(NumericInputType.Keypad)}
        >
          {renderRadioButton(NumericInputType.Keypad)}
          <NumericKeyboardInput
            initialValue={123}
            onChange={() => {}}
            disabled={true}
            style={{
              opacity: INACTIVE_OPACITY,
            }}
          />
          <Text
            style={[
              styles.labelSecondary,
              {
                color: theme.colors.text,
              },
            ]}
          >
            {t("Keypad")}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => handelInputTypeChange(NumericInputType.Stepper)}
          style={[
            styles.columnNumericTypeOption,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
            {
              opacity:
                valueDomain.inputType === NumericInputType.Stepper
                  ? 1.0
                  : INACTIVE_OPACITY,
            },
          ]}
        >
          {renderRadioButton(NumericInputType.Stepper)}
          <View style={styles.stepperExample}>
            <SmallNumberStepper
              value={123}
              min={123}
              max={123}
              disabled={true}
              onChange={() => {}}
              style={{
                opacity: INACTIVE_OPACITY,
              }}
            />
          </View>

          <Text
            style={[
              styles.labelSecondary,
              {
                color: theme.colors.text,
              },
            ]}
          >
            {t("Stepper")}
          </Text>
        </Pressable>
      </View>
      <View style={styles.rowNumericLimitsSwitch}>
        <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
          {t("Set limits")}
        </Text>
        <Switch
          value={valueDomain.areLimitsSet}
          onValueChange={handleRangeSelectionToggle}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primary,
          }}
          thumbColor={theme.colors.surface}
          style={eStyles.switchPressable}
        />
      </View>
      {valueDomain.areLimitsSet && (
        <>
          <View style={[styles.rowNumericLimitContainer]}>
            <Text style={[styles.labelSecondary, { color: theme.colors.text }]}>
              {t("Minimum")}
            </Text>
            <NumericKeyboardInput
              initialValue={valueDomain.min}
              onChange={handleUpdateMinimum}
              error={numericValueDomainErrors.minimum}
            />
          </View>
          <View style={[styles.rowNumericLimitContainer]}>
            <Text style={[styles.labelSecondary, { color: theme.colors.text }]}>
              {t("Maximum")}
            </Text>
            <NumericKeyboardInput
              initialValue={valueDomain.max}
              onChange={handleUpdateMaximum}
              error={numericValueDomainErrors.maximum}
            />
          </View>
        </>
      )}
    </View>
  );
}

type EditAssessmentScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "EditAssessmentScreen"
>;

export function EditAssessmentScreen() {
  const { t } = useTranslation();
  const route = useRoute();
  const navigation = useNavigation<EditAssessmentScreenNavigationProp>();
  const theme = useTheme();
  const db = useSQLiteContext();

  const [assessmentId, setAssessmentId] = React.useState<number | null>(null);
  const [name, setName] = React.useState("");
  const [assessmentType, setAssessmentType] = React.useState<ValueType | null>(
    null,
  );
  const [referenceValueDomain, setReferenceValueDomain] =
    React.useState<ValueDomain | null>(null);
  const [valueDomain, setValueDomain] = React.useState<ValueDomain>(null);
  const [selectValueDomainErrors, setSelectValueDomainErrors] = React.useState([
    false,
  ]);
  const [numericValueDomainErrors, setNumericValueDomainErrors] =
    React.useState({ minimum: false, maximum: false });

  // when modyfing an assessment we don't want to check for duplicate names
  const [initialName, setInitialName] = React.useState<string | null>(null);
  const [typeInputDisabled, setTypeInputDisabled] = React.useState(false);

  const [nameError, setNameError] = React.useState(false);
  const [assessmentTypeError, setAssessmentTypeError] = React.useState(false);

  const [mode, setMode] = React.useState<
    "create-and-go-back" | "update-and-go-back" | "schedule" | "one-time"
  >("create-and-go-back");

  const [existingNames, setExistingNames] = React.useState<string[]>([]);

  const loadAssessments = React.useCallback(async () => {
    const existingNames = await getExistingMedicineAndAssessmentNames(db);
    setExistingNames(existingNames);
  }, [db]);

  useFocusEffect(
    React.useCallback(() => {
      const params = route.params as {
        mode:
          "create-and-go-back" | "update-and-go-back" | "schedule" | "one-time";
        assessment: AssessmentWithIdParam;
      };
      setMode(params.mode);
      if (params.mode === "update-and-go-back") {
        setTypeInputDisabled(true);
      }

      const assessmentInit = params.assessment;
      if (assessmentInit) {
        setAssessmentId(assessmentInit.dbId);
        setName(assessmentInit.name);
        setInitialName(assessmentInit.name);
        setAssessmentType(assessmentInit.type);
        setReferenceValueDomain(assessmentInit.valueDomain);
        setValueDomain(assessmentInit.valueDomain);
      }
      loadAssessments();
    }, [route.params, loadAssessments]),
  );

  const validate = (
    nameIsOkWhenNotChanged: boolean,
  ): {
    name: string;
    type: ValueType;
    valueDomain: ValueDomain;
  } | null => {
    let asssessmentValidated = true;

    let newNameError = true;
    let newAssessmentTypeError = true;
    let newSelectValueDomainErrors = new Array(
      selectValueDomainErrors.length,
    ).fill(false);
    let newNumericValueDomainErrors = { minimum: false, maximum: false };

    let nameValidated = name.trim();
    const nameSameAsInitial = isEqualLowerCase(nameValidated, initialName);
    if (
      nameValidated &&
      ((nameValidated.length <= NAME_MAX_LENGTH &&
        !existingNames.includes(nameValidated.toLowerCase()) &&
        VALID_NAME.test(nameValidated)) ||
        (nameIsOkWhenNotChanged && nameSameAsInitial))
    ) {
      newNameError = false;
    }

    if (assessmentType) {
      newAssessmentTypeError = false;
    }

    let valueDomainValidated = null;
    if (
      assessmentType === ValueType.SingleSelect ||
      assessmentType === ValueType.MultiSelect
    ) {
      if (valueDomain && valueDomain instanceof SelectValueDomain) {
        newSelectValueDomainErrors = valueDomain.values.map(
          (v) => !v && VALID_NAME.test(v),
        );

        let valuesValidated = [];
        for (let i = 0; i < valueDomain.values.length; i++) {
          const value = valueDomain.values[i].trim();
          valuesValidated.push(value);
          if (valueDomain.values.slice(0, i).indexOf(value) > -1) {
            newSelectValueDomainErrors[i] = true;
          }
          if (!value) {
            newSelectValueDomainErrors[i] = true;
          }
          if (value.length > SELECT_VALUE_MAX_LENGTH) {
            newSelectValueDomainErrors[i] = true;
          }
          if (!VALID_NAME.test(value)) {
            newSelectValueDomainErrors[i] = true;
          }
        }
        valueDomainValidated = new SelectValueDomain(valuesValidated);
      }
    } else if (assessmentType === ValueType.Numeric) {
      if (valueDomain && valueDomain instanceof NumericValueDomain) {
        const maxError =
          !isFinite(valueDomain.max) || valueDomain.max > NUMERIC_MAX;
        const minError =
          !isFinite(valueDomain.min) || valueDomain.min < NUMERIC_MIN;
        newNumericValueDomainErrors = { minimum: minError, maximum: maxError };

        if (!maxError && !minError) {
          if (valueDomain.min >= valueDomain.max) {
            newNumericValueDomainErrors = { minimum: true, maximum: true };
          } else {
            valueDomainValidated = valueDomain;
          }
        }
      }
    } else {
      valueDomainValidated = valueDomain;
    }

    setNameError(newNameError);
    setAssessmentTypeError(newAssessmentTypeError);
    setSelectValueDomainErrors(newSelectValueDomainErrors);
    setNumericValueDomainErrors(newNumericValueDomainErrors);

    if (
      newAssessmentTypeError ||
      newNameError ||
      newSelectValueDomainErrors.some((v) => v) ||
      newNumericValueDomainErrors.maximum ||
      newNumericValueDomainErrors.minimum
    ) {
      asssessmentValidated = false;
    }
    if (asssessmentValidated && assessmentType) {
      return {
        name: nameValidated,
        type: assessmentType,
        valueDomain: valueDomainValidated,
      };
    }
    return null;
  };

  const handleAssessmentTypePick = (itemValue: ValueType) => {
    setAssessmentType(itemValue);
    const newValueDomain = getDefaultValueDomain(itemValue);
    setValueDomain(newValueDomain);
  };

  const handleSave = async () => {
    if (mode === "schedule") {
      const assessmentValidated = validate(false);
      if (!assessmentValidated) {
        return;
      }
      navigation.navigate("EditAssessmentScheduleScreen", {
        assessment: assessmentValidated,
      });
    } else if (mode === "one-time") {
      const assessmentValidated = validate(false);
      if (!assessmentValidated) {
        return;
      }
      navigation.navigate("EditSingleMeasurementScreen", {
        assessment: assessmentValidated,
      });
    } else if (mode === "update-and-go-back") {
      const assessmentValidated = validate(true);
      if (!assessmentValidated) {
        return;
      }
      if (assessmentId !== null) {
        await dbUpdateAssessment(db, {
          dbId: assessmentId,
          ...assessmentValidated,
        });
      } else {
        throw Error("Assessment ID has not been set.");
      }
      navigation.goBack();
    } else {
      // mode === "create-and-go-back"
      const assessmentValidated = validate(false);
      if (!assessmentValidated) {
        return;
      }
      await dbInsertAssessment(db, assessmentValidated);
      navigation.goBack();
    }
  };

  const renderSelectValueDomain = (valueDomain: SelectValueDomain) => {
    let notRemovableOptions: string[] = [];
    if (
      referenceValueDomain &&
      referenceValueDomain instanceof SelectValueDomain
    ) {
      notRemovableOptions = referenceValueDomain.values;
    }

    return (
      <>
        <View style={styles.rowActiveIngredientsHeader}>
          <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
            {t("Select options")}
          </Text>
        </View>

        <View>
          {valueDomain.values.map((v, idx) => {
            const editable = !notRemovableOptions.includes(v);
            return (
              <View key={idx} style={styles.selectRow}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={[
                      styles.selectInput,
                      {
                        borderColor: theme.colors.border,
                        backgroundColor: theme.colors.surface,
                      },
                      editable
                        ? {
                            color: theme.colors.text,
                          }
                        : {
                            color: theme.colors.textTertiary,
                            opacity: DISABLED_OPACITY,
                          },
                      selectValueDomainErrors[idx]
                        ? {
                            borderColor: theme.colors.error,
                            borderWidth: ERROR_BORDER_WIDTH,
                          }
                        : {},
                    ]}
                    onChangeText={(text: string) => {
                      setValueDomain(
                        new SelectValueDomain(
                          valueDomain.values.map((v, i) =>
                            i === idx ? text : v,
                          ),
                        ),
                      );
                    }}
                    defaultValue={v}
                    autoCapitalize="none"
                    editable={editable}
                  />
                </View>
                {valueDomain.values.length > 1 &&
                !notRemovableOptions.includes(v) ? (
                  <TouchableOpacity
                    onPress={() => {
                      setValueDomain(
                        new SelectValueDomain(
                          valueDomain.values.filter((_, i) => i !== idx),
                        ),
                      );
                      setSelectValueDomainErrors(
                        selectValueDomainErrors.filter((_, i) => i !== idx),
                      );
                    }}
                    style={styles.removeButton}
                  >
                    <Text
                      style={[
                        styles.removeButtonText,
                        { color: theme.colors.text },
                      ]}
                    >
                      ✕
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.removeButtonPlaceholder} />
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.selectRow}>
          <TouchableOpacity
            onPress={() => {
              setValueDomain(
                new SelectValueDomain([...valueDomain.values, ""]),
              );
              setSelectValueDomainErrors([...selectValueDomainErrors, false]);
            }}
            style={[styles.addButton, { borderColor: theme.colors.primary }]}
          >
            <Text
              style={[styles.addButtonText, { color: theme.colors.primary }]}
            >
              {t("+ Add Value")}
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  const renderNumericValueDomain = () => {
    return (
      <NumericValueDomainConfiguration
        referenceValueDomain={referenceValueDomain as NumericValueDomain}
        valueDomain={valueDomain as NumericValueDomain}
        setValueDomain={setValueDomain}
        numericValueDomainErrors={numericValueDomainErrors}
      />
    );
  };

  let renderValueDomain = () => <View></View>;
  let additionalKAVOffset = undefined;

  switch (assessmentType) {
    case ValueType.Numeric:
      renderValueDomain = renderNumericValueDomain;
      additionalKAVOffset = 0;
      break;
    case ValueType.SingleSelect:
    case ValueType.MultiSelect:
      if (valueDomain && valueDomain instanceof SelectValueDomain) {
        renderValueDomain = () => renderSelectValueDomain(valueDomain);
      }
      break;
  }
  return (
    <DefaultMainContainer>
      <DefaultKeyboardAvoidingView additionalOffset={additionalKAVOffset}>
        <ScrollView
          style={eStyles.mainScrollContainer}
          contentContainerStyle={eStyles.mainScrollContentContainer}
        >
          <View style={[styles.rowNameContainer]}>
            <TextInput
              placeholder="Assessment Name"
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
          <View style={styles.rowPickerContainer}>
            <ModalPicker
              placeholder={t("Select Type")}
              values={Object.values(ValueType)}
              selectedValue={assessmentType}
              onValueChange={handleAssessmentTypePick}
              getLabel={assessmentTypeToDisplayForm}
              pressableStyle={eStyles.fullWidthPickerPressable}
              error={assessmentTypeError}
              disabled={typeInputDisabled}
              disabledMessage={t(
                "The type of an existing assessment cannot be modified.",
              )}
            />
          </View>
          {renderValueDomain()}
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
            {["create-and-go-back", "update-and-go-back"].includes(mode)
              ? "Save"
              : "Next"}
          </Text>
        </TouchableOpacity>
      </View>
    </DefaultMainContainer>
  );
}

const SELECT_HEIGHT: number = 50;

const styles = StyleSheet.create({
  rowNameContainer: {
    marginBottom: 28,
  },
  rowPickerContainer: {
    marginBottom: 32,
  },
  rowNumericLabelContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 10,
  },
  rowNumericContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginBottom: 10,
  },
  columnNumericTypeOption: {
    width: 150,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: DEFAULT_BORDER_RADIUS,
    borderWidth: 1,
  },
  stepperExample: {
    width: 130,
    height: PRESSABLE_HEIGHT,
  },
  labelSecondary: {
    fontSize: 16,
    fontWeight: "400",
  },
  rowNumericLimitsSwitch: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  rowNumericLimitContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  numberStepperInput: {
    width: "50%",
    height: PRESSABLE_HEIGHT,
  },
  rowActiveIngredientsHeader: {
    marginBottom: 12,
  },
  selectRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    marginHorizontal: 20,
    gap: 10,
  },
  selectInput: {
    height: SELECT_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: 12,
    marginLeft: 20,
    fontSize: 17,
  },
  removeButton: {
    width: 20,
    height: SELECT_HEIGHT,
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
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    borderStyle: "dashed",
    alignItems: "center",
    height: SELECT_HEIGHT,
    paddingHorizontal: 15,
    marginLeft: 20,
    marginRight: 30,
  },
  addButtonText: {
    fontSize: 17,
    fontWeight: "600",
  },
});
