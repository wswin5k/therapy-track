import React from "react";
import { useTranslation } from "react-i18next";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import RNDateTimePicker, {
  DateTimePickerChangeEvent,
} from "@react-native-community/datetimepicker";
import { Group, IntervalUnit } from "../../../models/Frequency";
import { Frequency } from "../../../models/Frequency";
import {
  FrequencySelection,
  frequencyToDisplayForm,
  getWeekdays,
} from "./common";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  useTheme,
} from "@react-navigation/native";
import { AssessmentParam, RootStackParamList } from "../..";
import { useSQLiteContext } from "expo-sqlite";
import {
  dbGetAssessmentSchedules,
  dbGetGroups,
  dbGetUnscheduledMeasurementRecords,
  dbInsertAssessmentSchedule,
  dbInsertAssessmentScheduleWithAssessment,
} from "../../../models/dbAccess";
import { DefaultMainContainer } from "../../../components/DefaultMainContainer";
import { DropdownPicker } from "../../../components/DropdownPicker";
import { ModalPicker } from "../../../components/ModalPicker";
import { assingDefaultGroups, frequencySelectionMap } from "./common";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  AssessmentSchedule,
  Measurement,
} from "../../../models/AssessmentSchedule";
import { UnscheduledMeasurementRecord } from "../../../models/Records";
import { ERROR_BORDER_WIDTH } from "../../../commonStyles";
import {
  dayDifference,
  getTodayDateOnly,
  getWeekday,
  toDisplayConcise,
} from "../../../dateOnlyUtils";
import { eStyles, PRESSABLE_HEIGHT } from "../../../commonStyles";
import { frequencySelectionToPickerLabels } from "./common";
import { DefaultKeyboardAvoidingView } from "../../../components/DefaultKeyboardAvoidingView";
import { gcd, isLessOrEqualDate } from "../../utils";

class ArithmeticProgression {
  constructor(
    public start: number,
    public end: number | null,
    public interval: number,
  ) {}
}

function getSmallerDateSafe(a: Date | null, b: Date | null): Date | null {
  if (a === null && b === null) {
    return null;
  } else if (a === null) {
    return b;
  } else if (b === null) {
    return a;
  } else {
    return isLessOrEqualDate(a, b) ? a : b;
  }
}

export function checkForGroupConflictsWithSchedules(
  existingSchedules: AssessmentSchedule[],
  freq: Frequency,
  measurements: { groupId: number | null; offset: number }[],
  startDate: Date,
  endDate: Date | null,
): Set<number | null> {
  const matchingSchedules = existingSchedules.filter((es) => {
    //const esGroupIds = new Set(es.measurements.map((m) => m.groupId));
    //const commonGroupIds = esGroupIds.intersection(groupIds);
    if (
      // closed intervals overlap
      (endDate !== null &&
        es.endDate !== null &&
        isLessOrEqualDate(es.startDate, endDate) &&
        isLessOrEqualDate(startDate, es.endDate)) ||
      // closed interval with open interval overlap
      (endDate !== null &&
        es.endDate === null &&
        isLessOrEqualDate(es.startDate, endDate)) ||
      (endDate === null &&
        es.endDate !== null &&
        isLessOrEqualDate(startDate, es.endDate)) ||
      // both open intervals always overlap
      (endDate === null && es.endDate === null)
    ) {
      return true;
    }
  });

  const aIntervalLengthInDays =
    freq.intervalUnit === IntervalUnit.week
      ? freq.intervalLength * 7
      : freq.intervalLength;
  const arithemticProgressionPairs: {
    infinite: boolean;
    groupId: number | null;
    aAP: ArithmeticProgression;
    bAP: ArithmeticProgression;
  }[] = [];

  matchingSchedules.forEach((es) => {
    const earlierEnd = getSmallerDateSafe(endDate, es.endDate);

    let aStartBaseline = null;
    let bStartBaseline = null;

    let abEnd = null;
    const bIntervalLengthInDays =
      es.freq.intervalUnit === IntervalUnit.week
        ? es.freq.intervalLength * 7
        : freq.intervalLength;

    if (isLessOrEqualDate(startDate, es.startDate)) {
      // a's startDate is 0 point
      bStartBaseline = dayDifference(startDate, es.startDate);
      aStartBaseline = 0;

      if (earlierEnd !== null) {
        abEnd = dayDifference(startDate, earlierEnd);
      }
    } else {
      // b's startDate is 0 point
      bStartBaseline = 0;
      aStartBaseline = dayDifference(startDate, es.startDate);

      if (earlierEnd !== null) {
        abEnd = dayDifference(es.startDate, earlierEnd);
      }
    }

    for (const aMeasurement of es.measurements) {
      for (const bMeasurement of measurements) {
        if (aMeasurement.groupId !== bMeasurement.groupId) {
          continue;
        }

        arithemticProgressionPairs.push({
          infinite: abEnd === null,
          groupId: aMeasurement.groupId,
          aAP: new ArithmeticProgression(
            aStartBaseline + aMeasurement.offset,
            abEnd,
            aIntervalLengthInDays,
          ),
          bAP: new ArithmeticProgression(
            bStartBaseline + bMeasurement.offset,
            abEnd,
            bIntervalLengthInDays,
          ),
        });
      }
    }
  });

  const conflicitngGroupIds: Set<number | null> = new Set();

  for (const { infinite, aAP, bAP, groupId } of arithemticProgressionPairs) {
    if (!infinite) {
      const aDays = new Set();
      const bDays = new Set();
      let aDay = aAP.start;
      while (aDay <= aAP.end!) {
        aDays.add(aDay);
        aDay += aAP.interval;
      }

      let bDay = bAP.start;
      while (bDay <= bAP.end!) {
        bDays.add(bDay);
        bDay += bAP.interval;
      }

      const abDays = aDays.intersection(bDays);
      if (abDays.size > 0) {
        conflicitngGroupIds.add(groupId);
      }
    } else {
      if (
        Math.abs(aAP.start - bAP.start) % gcd(aAP.interval, bAP.interval) ===
        0
      ) {
        conflicitngGroupIds.add(groupId);
      }
    }
  }
  return conflicitngGroupIds;
}

export function checkForRecordConflicts(
  existingSchedules: AssessmentSchedule[],
  existingUnscheduledRecords: UnscheduledMeasurementRecord[],
  groupId: number | null,
  date: Date,
): boolean {
  let conflict = false;
  for (const r of existingUnscheduledRecords) {
    if (r.date === date && r.groupId === groupId) {
      conflict = true;
    }
  }

  // probably iterate until date and check the conflict
  for (const s of existingSchedules) {
  }

  return true;
}

type EditAssessmentScheduleScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "EditAssessmentScheduleScreen"
>;

export function EditAssessmentScheduleScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const navigation =
    useNavigation<EditAssessmentScheduleScreenNavigationProp>();
  const route = useRoute();
  const db = useSQLiteContext();

  const [freqSelection, setFreqSelection] =
    React.useState<FrequencySelection | null>(null);
  const freqRef = React.useRef<Frequency | null>(null);
  const [customFreqLabel, setCustomFreqLabel] = React.useState<string | null>(
    null,
  );
  const [freqSelectionError, setFreqSelectionError] =
    React.useState<boolean>(false);

  const [measurementIdxToGroupId, setMeasurementIdxToGroupId] = React.useState<
    (number | null)[]
  >([null]);
  // offsets for the measurement
  // more than one values are used only
  // with "specific weekdays" custom frequency
  // the measurements will be cartesian-multiplied with it
  const offsetsMultiplier = React.useRef<number[] | null>([0]);

  const [isStartDatePickerOpened, setIsStartDatePickerOpened] =
    React.useState<boolean>(false);
  const [startDate, setStartDate] = React.useState<Date | null>(null);
  const [startDateError, setStartDateError] = React.useState<boolean>(false);
  const [isEndDatePickerOpened, setIsEndDatePickerOpened] =
    React.useState<boolean>(false);
  const [endDate, setEndDate] = React.useState<Date | null>(null);

  const [assessment, setAssessment] = React.useState<AssessmentParam | null>(
    null,
  );

  const [groupsMap, setGroupsMap] = React.useState<Map<number, Group>>(
    new Map(),
  );
  const measurementIdxToDefaultGroupId = React.useRef<Map<number, number>>(
    new Map(),
  );
  const groupsIds = React.useMemo(
    () => [-1, ...Array.from(groupsMap.values()).map((g) => g.dbId)],
    [groupsMap],
  );
  const [groupsErrors, setGroupsErrors] = React.useState<boolean[]>([]);

  const existingAssessmentSchedulesRef = React.useRef<AssessmentSchedule[]>([]);
  const existingUnscheduledMeasurementRecordsRef = React.useRef<
    UnscheduledMeasurementRecord[]
  >([]);

  const weekdays = React.useMemo(() => {
    return getWeekdays(i18n.resolvedLanguage || i18n.language);
  }, [i18n.resolvedLanguage, i18n.language]);

  const frequencySelectionToPickerLabelsExt =
    (specialCustomLabel: boolean) => (key: FrequencySelection | null) => {
      if (specialCustomLabel && key === FrequencySelection.Custom) {
        return customFreqLabel;
      }
      return key ? frequencySelectionToPickerLabels(key) : null;
    };
  const resetMeasurementGroups = (count: number) => {
    setMeasurementIdxToGroupId(
      count === 1
        ? [null]
        : Array.from(
            { length: count },
            (_, idx) => measurementIdxToDefaultGroupId.current.get(idx) ?? null,
          ),
    );
  };

  const loadData = React.useCallback(async () => {
    const groups = await dbGetGroups(db);
    const newGroupsMap = new Map();
    groups.forEach((g) => newGroupsMap.set(g.dbId, g));
    setGroupsMap(newGroupsMap);
    measurementIdxToDefaultGroupId.current = assingDefaultGroups(groups);
    resetMeasurementGroups(measurementIdxToGroupId.length);

    const params = route.params as {
      assessment: AssessmentParam;
      scheduleId?: number;
      customFrequency?: {
        freq: Frequency;
        offsetsMultiplier: number[];
      };
    };
    setAssessment(params.assessment);

    if (params.customFrequency) {
      freqRef.current = params.customFrequency?.freq ?? null;
      const freq = params.customFrequency.freq;
      offsetsMultiplier.current = params.customFrequency.offsetsMultiplier;
      const newNMeasurements =
        freq.intervalUnit === IntervalUnit.week && freq.intervalLength === 1
          ? 1
          : freq.numberOfDosages;
      resetMeasurementGroups(newNMeasurements);

      setGroupsErrors(Array.from({ length: newNMeasurements }, () => false));
      const frequencyLabel = frequencyToDisplayForm(
        t,
        weekdays,
        freq,
        params.customFrequency.offsetsMultiplier,
      );
      setCustomFreqLabel("Custom: " + frequencyLabel);
      setFreqSelectionError(false);
      navigation.setParams({ customFrequency: undefined });
    }

    existingAssessmentSchedulesRef.current = (
      await dbGetAssessmentSchedules(db)
    ).filter(
      (a) =>
        params.assessment.dbId !== undefined &&
        a.assessment.dbId === params.assessment.dbId,
    );
    existingUnscheduledMeasurementRecordsRef.current = (
      await dbGetUnscheduledMeasurementRecords(db)
    ).filter(
      (a) =>
        params.assessment.dbId !== undefined &&
        a.assessmentId === params.assessment.dbId,
    );
  }, [
    db,
    navigation,
    route.params,
    t,
    weekdays,
    measurementIdxToGroupId.length,
  ]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const handleFrequencyPicker = (item: FrequencySelection | null) => {
    setCustomFreqLabel(null);

    if (!item) {
      freqRef.current = null;
      setFreqSelection(null);
      resetMeasurementGroups(1);
      return;
    }

    setFreqSelection(item);

    if (item === FrequencySelection.Custom) {
      freqRef.current = null;
      resetMeasurementGroups(1);
      navigation.navigate("EditCustomFrequencyScreen");
      return;
    }

    setFreqSelectionError(false);
    const freq = frequencySelectionMap[item];
    freqRef.current = freq;
    if (freq.intervalUnit === IntervalUnit.week) {
      offsetsMultiplier.current = null;
    } else {
      offsetsMultiplier.current = [0];
    }
    resetMeasurementGroups(freq.numberOfDosages);
  };

  const handleSelectStartDate = () => {
    setIsStartDatePickerOpened(true);
  };
  const handleStartDateChange = (_: DateTimePickerChangeEvent, date?: Date) => {
    if (date) {
      setStartDate(date);
      setStartDateError(false);
    }
    setIsStartDatePickerOpened(false);
  };
  const handleStartDateDismiss = () => {
    setIsStartDatePickerOpened(false);
  };
  const handleStartDateClear = () => {
    setStartDate(null);
    setIsStartDatePickerOpened(false);
  };

  const handleSelectEndDate = () => {
    setIsEndDatePickerOpened(true);
  };
  const handleEndDateChange = (_: DateTimePickerChangeEvent, date?: Date) => {
    if (date) {
      setEndDate(date);
    }
    setIsEndDatePickerOpened(false);
  };
  const handeEndDateDismiss = () => {
    setIsEndDatePickerOpened(false);
  };
  const handeEndDateClear = () => {
    setEndDate(null);
    setIsEndDatePickerOpened(false);
  };

  const validate = (): {
    freq: Frequency;
    startDate: Date;
    endDate: Date | null;
    measurements: {
      index: number;
      offset: number;
      groupId: number | null;
    }[];
  } | null => {
    let isDataValid = true;

    if (!freqRef.current) {
      isDataValid = false;
      setFreqSelectionError(true);
    } else {
      setFreqSelectionError(false);
    }

    if (!startDate) {
      isDataValid = false;
      setStartDateError(true);
    } else {
      setStartDateError(false);
    }

    if (!(endDate === null || (startDate && endDate && startDate <= endDate))) {
      isDataValid = false;
    } else {
      isDataValid = true;
    }

    let measurements = [];
    if (startDate) {
      const offsetsMultiplierValidated = offsetsMultiplier.current ?? [
        getWeekday(startDate),
      ];
      for (const [mIdx, m] of measurementIdxToGroupId.entries()) {
        for (const [oIdx, o] of offsetsMultiplierValidated.entries()) {
          measurements.push({
            groupId: m,
            index: mIdx * offsetsMultiplierValidated.length + oIdx,
            offset: o,
          });
        }
      }
    }

    if (isDataValid && freqRef.current && startDate) {
      const conflictingGroupIds = checkForGroupConflictsWithSchedules(
        existingAssessmentSchedulesRef.current,
        freqRef.current,
        measurements,
        startDate,
        endDate,
      );
      console.log(conflictingGroupIds);

      const newGroupsErros: boolean[] = [];
      for (const groupId of measurementIdxToGroupId) {
        if (conflictingGroupIds.has(groupId)) {
          newGroupsErros.push(true);
        } else {
          newGroupsErros.push(false);
        }
      }

      if (newGroupsErros.some(Boolean)) {
        isDataValid = false;
      }
      setGroupsErrors(newGroupsErros);
    }

    if (isDataValid && freqRef.current && startDate) {
      return {
        freq: freqRef.current,
        startDate,
        endDate,
        measurements,
      };
    }

    return null;
  };

  const handleSave = async () => {
    const validatedData = validate();

    if (!validatedData) {
      return;
    }
    if (assessment && assessment.dbId) {
      await dbInsertAssessmentSchedule(db, assessment.dbId, {
        startDate: validatedData.startDate,
        endDate: validatedData.endDate,
        freq: validatedData.freq,
        measurements: validatedData.measurements,
      });
      navigation.popToTop();
    } else if (assessment) {
      await dbInsertAssessmentScheduleWithAssessment(db, assessment, {
        startDate: validatedData.startDate,
        endDate: validatedData.endDate,
        freq: validatedData.freq,
        measurements: validatedData.measurements,
      });
      navigation.popToTop();
    } else {
      throw Error("Medicine has not been provided");
    }
  };

  const createGroupInputHandler = (idx: number) => {
    return (newGroupId: number) => {
      setGroupsErrors((prev) =>
        prev.map((e, eIdx) => (eIdx === idx ? false : e)),
      );
      const newGroupIdNormalized = newGroupId === -1 ? null : newGroupId;
      setMeasurementIdxToGroupId((current) =>
        current.map((gId, mIdx) => (mIdx === idx ? newGroupIdNormalized : gId)),
      );
    };
  };

  return (
    <DefaultMainContainer>
      <DefaultKeyboardAvoidingView additionalOffset={0}>
        <ScrollView
          style={eStyles.mainScrollContainer}
          contentContainerStyle={eStyles.mainScrollContentContainer}
        >
          <View style={[styles.rowFrequencyPicker]}>
            <ModalPicker
              values={Object.values(FrequencySelection)}
              selectedValue={freqSelection}
              onValueChange={handleFrequencyPicker}
              getLabel={frequencySelectionToPickerLabelsExt(false)}
              getPressableLabel={frequencySelectionToPickerLabelsExt(true)}
              placeholder="Select frequency"
              pressableStyle={eStyles.fullWidthPickerPressable}
              error={freqSelectionError}
            />
          </View>

          {measurementIdxToGroupId.length > 1 ? (
            <View style={[styles.rowMeasurementsHeaders]}>
              <View style={styles.measurementHeaderContainer}>
                <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
                  {t("Measurement")}
                </Text>
              </View>
              <View style={styles.measurementHeaderContainer}>
                <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
                  {t("Group")}
                </Text>
              </View>
            </View>
          ) : (
            ""
          )}

          <View style={styles.measurementsContainer}>
            {measurementIdxToGroupId.map((gId, mIdx) => (
              <View
                // complex key to re-render when there is a change in initialValue
                key={mIdx * 10 + (gId ?? -1)}
                style={styles.rowMeasurement}
              >
                {measurementIdxToGroupId.length > 1 ? (
                  <View style={styles.measurementOrdinalContainer}>
                    <Text
                      style={[
                        styles.measurementText,
                        { color: theme.colors.text },
                      ]}
                    >
                      {t(`number_ordinal_${mIdx + 1}`)}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.measurementGroupContainer}>
                    <Text
                      style={[eStyles.labelText, { color: theme.colors.text }]}
                    >
                      {t("Group")}
                    </Text>
                  </View>
                )}
                <View style={[styles.measurementGroupPickerContainer]}>
                  <DropdownPicker
                    options={groupsIds}
                    value={gId ?? -1}
                    onValueChange={createGroupInputHandler(mIdx)}
                    getLabel={(gIdx) =>
                      gIdx === -1 ? "None" : (groupsMap.get(gIdx)?.name ?? "")
                    }
                    placeholder="group"
                    pressableStyle={{
                      borderColor: theme.colors.border,
                      backgroundColor: theme.colors.surface,
                    }}
                    error={groupsErrors[mIdx]}
                  />
                </View>
              </View>
            ))}
          </View>

          <View style={styles.rowDate}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("Start date")}
            </Text>
            <TouchableOpacity
              onPress={handleSelectStartDate}
              style={[
                eStyles.datePressable,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
                startDateError && {
                  borderColor: theme.colors.error,
                  borderWidth: ERROR_BORDER_WIDTH,
                },
              ]}
            >
              <Text
                style={[eStyles.pressableText, { color: theme.colors.text }]}
              >
                {startDate
                  ? toDisplayConcise(startDate, i18n.resolvedLanguage)
                  : t("Select date")}
              </Text>
            </TouchableOpacity>
          </View>
          {isStartDatePickerOpened ? (
            <RNDateTimePicker
              mode="date"
              value={startDate ?? getTodayDateOnly()}
              onValueChange={handleStartDateChange}
              onDismiss={handleStartDateDismiss}
              neutralButton={{ label: "Clear", textColor: "" }}
              onNeutralButtonPress={handleStartDateClear}
            />
          ) : (
            ""
          )}

          <View style={styles.rowDate}>
            <Text style={[eStyles.labelText, { color: theme.colors.text }]}>
              {t("End date")}
            </Text>
            <TouchableOpacity
              onPress={handleSelectEndDate}
              style={[
                eStyles.datePressable,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text
                style={[eStyles.pressableText, { color: theme.colors.text }]}
              >
                {endDate
                  ? toDisplayConcise(endDate, i18n.resolvedLanguage)
                  : t("No end date")}
              </Text>
            </TouchableOpacity>
          </View>

          {isEndDatePickerOpened ? (
            <RNDateTimePicker
              mode="date"
              value={endDate ?? getTodayDateOnly()}
              minimumDate={startDate ? startDate : undefined}
              onValueChange={handleEndDateChange}
              onDismiss={handeEndDateDismiss}
              neutralButton={{ label: "Clear", textColor: "" }}
              onNeutralButtonPress={handeEndDateClear}
            />
          ) : (
            ""
          )}
        </ScrollView>
      </DefaultKeyboardAvoidingView>

      <View
        style={[
          eStyles.footer,
          {
            backgroundColor: theme.colors.background,
            borderTopColor: theme.colors.border,
          },
        ]}
      >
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
  rowFrequencyPicker: {
    marginBottom: 16,
  },
  measurementsContainer: {
    marginBottom: 24,
  },
  rowMeasurementsHeaders: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 40,
  },
  rowMeasurement: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: PRESSABLE_HEIGHT,
    marginBottom: 6,
  },
  measurementHeaderContainer: {
    width: "45%",
    justifyContent: "center",
    alignItems: "center",
  },
  measurementOrdinalContainer: {
    width: "45%",
    height: PRESSABLE_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  measurementGroupContainer: {
    width: "45%",
    height: PRESSABLE_HEIGHT,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  measurementText: {
    fontSize: 19,
    fontWeight: "400",
  },
  measurementGroupPickerContainer: {
    justifyContent: "center",
    width: "45%",
    overflow: "hidden",
  },
  rowDate: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
});
