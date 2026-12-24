import React from "react";
import { useTranslation } from "react-i18next";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import {
  useRoute,
  useNavigation,
  useTheme,
  useFocusEffect,
} from "@react-navigation/native";
import { DefaultMainContainer } from "../../components/DefaultMainContainer";
import { useSQLiteContext } from "expo-sqlite";
import {
  DEFAULT_PRESSABLE_WIDTH,
  eStyles,
  PRESSABLE_HEIGHT,
} from "../../commonStyles";
import { DropdownPicker } from "../../components/DropdownPicker";
import {
  EmptyTreatment,
  OperationAny,
  OperationBoolean,
  OperationNumber,
} from "../../models/Gauge";
import { dbMetricsGetAll } from "../../models/dbRecordsService";
import { Metric, SourceType } from "../../models/Gauge";
import { ModalPicker } from "../../components/ModalPicker";
import { SmallNumberStepper } from "../../components/SmallNumberStepper";
import { dbInsertGauge, dbUpdateGauge } from "../../models/dbAccess";
import { stripActiveIngredientSuffix } from "../../models/MedicineSchedule";
import { DefaultKeyboardAvoidingView } from "../../components/DefaultKeyboardAvoidingView";

const MAX_PRECISION = 5;
const MAX_LENGTH_IN_DAYS = 1000;

export function getEmptyTreatmentLabel(
  value: EmptyTreatment,
  type: SourceType,
): string {
  switch (value) {
    case EmptyTreatment.Omit:
      return "Omit";
    case EmptyTreatment.ZeroFill:
      return type === SourceType.AssessmentBoolean ? "Use No" : "Use zeros";
  }
}

export function getOperationLabel(value: OperationAny): string {
  switch (value) {
    case OperationBoolean.PercentTrue:
      return "% Yes";
    case OperationBoolean.PercentFalse:
      return "% No";
    case OperationNumber.Average:
      return "Average";
    case OperationNumber.Total:
      return "Total";
    case OperationNumber.Minimum:
      return "Minimum";
    case OperationNumber.Maximum:
      return "Maximum";
    case OperationNumber.PercentNotZero:
      return "% not zero";
  }
}

export function EditGaugeScreen() {
  const { t } = useTranslation();
  const route = useRoute();
  const db = useSQLiteContext();
  const navigation = useNavigation();
  const theme = useTheme();

  const [metrics, setMetrics] = React.useState<Map<string, Metric[]>>(
    new Map(),
  );
  const [operationsDomain, setOperationsDomain] = React.useState<
    OperationAny[]
  >(Object.values(OperationNumber));

  const [gaugeId, setGaugeId] = React.useState<number | null>(null);
  const [column, setColumn] = React.useState<Metric | null>(null);
  const [operation, setOperation] = React.useState<OperationAny>(
    operationsDomain[0],
  );
  const [lengthInDays, setLengthInDays] = React.useState<number>(7);
  const [emptyTreatment, setEmptyTreatment] = React.useState<EmptyTreatment>(
    EmptyTreatment.Omit,
  );
  const [precision, setPrecision] = React.useState<number>(2);

  const [columnError, setColumnError] = React.useState<boolean>(false);
  const [lengthInDaysError, setLengthInDaysError] =
    React.useState<boolean>(false);

  const loadMetrics = React.useCallback(async () => {
    const newMetrics = await dbMetricsGetAll(db);
    setMetrics(newMetrics);
  }, [db]);

  useFocusEffect(
    React.useCallback(() => {
      const params = route.params as {
        gauge?: {
          dbId: number;
          sourceColumn: Metric;
          operation: OperationAny;
          emptyTreatment: EmptyTreatment;
          lengthInDays: number;
          precision: number;
        };
        metrics?: Map<string, Metric[]>;
      };

      if (params.gauge) {
        setGaugeId(params.gauge.dbId);
        setColumn(params.gauge.sourceColumn);
        setOperation(params.gauge.operation);
        setLengthInDays(params.gauge.lengthInDays);
        setEmptyTreatment(params.gauge.emptyTreatment);
        setPrecision(params.gauge.precision);
        let newOperationsDomain: OperationAny[] =
          Object.values(OperationNumber);
        if (
          params.gauge.sourceColumn.sourceType === SourceType.AssessmentBoolean
        ) {
          newOperationsDomain = Object.values(OperationBoolean);
        }
        setOperationsDomain(newOperationsDomain);
      }

      if (params.metrics) {
        setMetrics(params.metrics);
      } else {
        loadMetrics();
      }
    }, [loadMetrics, route.params]),
  );

  const validate = (): {
    sourceColumn: Metric;
    operation: OperationAny;
    emptyTreatment: EmptyTreatment;
    lengthInDays: number;
    precision: number;
  } | null => {
    let valid = true;

    if (column) {
      setColumnError(false);
    } else {
      valid = false;
      setColumnError(true);
    }

    if (
      isFinite(lengthInDays) &&
      Number.isInteger(lengthInDays) &&
      lengthInDays >= 1 &&
      lengthInDays <= MAX_LENGTH_IN_DAYS
    ) {
      setLengthInDaysError(false);
    } else {
      setLengthInDaysError(true);
      valid = false;
    }

    if (valid) {
      return {
        sourceColumn: column!,
        operation,
        emptyTreatment,
        lengthInDays: Math.floor(lengthInDays),
        precision: Math.floor(precision),
      };
    }
    return null;
  };

  const handleSave = async () => {
    const validatedData = validate();

    if (validatedData) {
      if (gaugeId === null) {
        await dbInsertGauge(db, validatedData);
      } else {
        await dbUpdateGauge(db, { ...validatedData, dbId: gaugeId });
      }
      navigation.goBack();
    }
  };

  const handleEmptyTreatmentChange = (value: EmptyTreatment) => {
    setEmptyTreatment(value);
  };

  const handleColumnChange = (value: Metric) => {
    setColumn(value);
    let newOperationsDomain: OperationAny[] = Object.values(OperationNumber);
    if (value.sourceType === SourceType.AssessmentBoolean) {
      newOperationsDomain = Object.values(OperationBoolean);
    }
    setColumnError(false);
    setOperationsDomain(newOperationsDomain);
    setOperation(newOperationsDomain[0]);
  };

  return (
    <DefaultMainContainer>
      <DefaultKeyboardAvoidingView additionalOffset={0}>
        <ScrollView
          style={eStyles.mainScrollContainer}
          contentContainerStyle={eStyles.mainScrollContentContainer}
        >
          <View style={styles.rowContainer}>
            <ModalPicker
              values={metrics}
              selectedValue={column}
              onValueChange={handleColumnChange}
              getLabel={(c) => stripActiveIngredientSuffix(c.label)}
              pressableStyle={{
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
              }}
              placeholder={t("Select source records")}
              disabled={gaugeId !== null}
              error={columnError}
            />
          </View>

          <View style={styles.rowEmptyValuesContainer}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("Operation")}
            </Text>
            <View style={[styles.pickerContainer]}>
              <DropdownPicker
                options={operationsDomain}
                value={operation}
                onValueChange={(value) => setOperation(value)}
                getLabel={getOperationLabel}
                pressableStyle={{
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surface,
                }}
              />
            </View>
          </View>
          <View style={styles.rowEmptyValuesContainer}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("Period in days")}
            </Text>
            <View style={styles.numberStepperContainer}>
              <SmallNumberStepper
                onChange={(value) => setLengthInDays(value)}
                value={lengthInDays}
                fractionalStepsBelowZero={false}
                allowFractions={false}
                allowKeyboard={true}
                min={1}
                max={MAX_LENGTH_IN_DAYS}
                error={lengthInDaysError}
              />
            </View>
          </View>

          <View style={styles.rowEmptyValuesContainer}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("Days with no values")}
            </Text>
            <View style={[styles.pickerContainer]}>
              <DropdownPicker
                options={Object.values(EmptyTreatment)}
                value={emptyTreatment}
                onValueChange={handleEmptyTreatmentChange}
                getLabel={(v) =>
                  getEmptyTreatmentLabel(
                    v,
                    column?.sourceType ?? SourceType.AssessmentNumeric,
                  )
                }
                pressableStyle={{
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surface,
                }}
              />
            </View>
          </View>
          <View style={styles.rowEmptyValuesContainer}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("Decimal precision")}
            </Text>
            <View style={styles.numberStepperContainer}>
              <SmallNumberStepper
                onChange={(value) => setPrecision(value)}
                value={precision}
                fractionalStepsBelowZero={false}
                allowFractions={false}
                allowKeyboard={false}
                min={0}
                max={MAX_PRECISION}
              />
            </View>
          </View>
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
            {t("Save")}
          </Text>
        </TouchableOpacity>
      </View>
    </DefaultMainContainer>
  );
}

const styles = StyleSheet.create({
  rowContainer: {
    marginBottom: 32,
  },
  rowEmptyValuesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },
  numberStepperContainer: {
    maxWidth: "45%",
    width: DEFAULT_PRESSABLE_WIDTH,
    height: PRESSABLE_HEIGHT,
  },
  pickerContainer: {
    justifyContent: "center",
    maxWidth: "45%",
    width: DEFAULT_PRESSABLE_WIDTH,
    overflow: "hidden",
  },
});
