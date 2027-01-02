import {
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useTheme } from "@react-navigation/native";
import React from "react";
import {
  dbDeleteScheduledDosageRecord,
  dbGetScheduledDosageRecords,
  dbGetMedicines,
  dbGetMedicineSchedules,
  dbGetUnscheduledDosageRecords,
  dbInsertScheduledDosageRecord,
  dbGetGroups,
  dbDeleteUnscheduledDosageRecord,
  dbGetUnscheduledMeasurementRecords,
  dbGetAssessments,
  dbDeleteUnscheduledMeasurementRecord,
  dbGetAssessmentSchedules,
  dbGetScheduledMeasurementRecords,
  dbInsertScheduledMeasurementRecord,
  dbDeleteScheduledMeasurementRecord,
  dbInsertUnscheduledMeasurementRecord,
  dbInsertUnscheduledDosageRecord,
} from "../../../models/dbAccess";
import { useSQLiteContext } from "expo-sqlite";
import { useTranslation } from "react-i18next";
import { Medicine, MedicineSchedule } from "../../../models/MedicineSchedule";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import { Group, IntervalUnit } from "../../../models/Frequency";
import {
  cancelGroupNotification,
  scheduleGroupNotification,
} from "../../../services/notificationService";
import {
  baseUnitToDoseHeader,
  baseUnitToSingularShortForm,
} from "../../enumMappings";
import {
  AssessmentValue,
  sortArrayMeasurementValue,
} from "../../../models/Records";
import {
  Assessment,
  AssessmentSchedule,
  NumericInputType,
  NumericValueDomain,
  ValueType,
} from "../../../models/AssessmentSchedule";
import { ValueInputDialog } from "../../../components/ValueInputDialog";
import {
  dayDifference,
  getShiftedDateOnly,
  getWeekday,
} from "../../../dateOnlyUtils";
import { getTodayDateOnly } from "../../../dateOnlyUtils";
import { FlickerView } from "../../../components/FlickerView";
import { DEFAULT_BORDER_RADIUS } from "../../../commonStyles";
import {
  ScheduledMeasurementBottomSheet,
  ScheduledMeasurementInfo,
} from "./ScheduledMeasurementBottomSheet";
import {
  UnscheduledMeasurementBottomSheet,
  UnscheduledMeasurementInfo,
} from "./UnscheduledMeasurementBottomSheet";
import {
  ScheduledDosageBottomSheet,
  ScheduledDosageInfo,
} from "./ScheduledDosageBottomSheet";
import {
  UnscheduledDosageBottomSheet,
  UnscheduledDosageInfo,
} from "./UnscheduledDosageBottomSheet";
import { ConfirmationDialog } from "../../../components/ConfirmationDialog";
import {
  MAX_DOSAGE_AMOUNT,
  MIN_DOSAGE_AMOUNT,
} from "../../../validationConstants";

const FF_SHOW_CARD_SUBTITLES = false;

const pair = (a: number, b: number): number => {
  return 0.5 * (a + b) * (a + b + 1) + b;
};

function UnscheduledDosage({
  dosage,
  handleLongPress,
  isDisabled,
}: {
  dosage: UnscheduledDosageInfo;
  bottomBorder: boolean;
  handleLongPress: (dosage: UnscheduledDosageInfo) => void;
  isDisabled: boolean;
}) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View>
      <TouchableOpacity
        key={dosage.dosageRecordId}
        style={[styles.scheduleItem]}
        onLongPress={(e) => {
          if (isDisabled) {
            e.stopPropagation();
          } else {
            handleLongPress(dosage);
          }
        }}
      >
        <View style={[styles.scheduleContent, { flex: 5 }]}>
          <Text
            style={[
              styles.unscheduledContentText,
              {
                color: theme.colors.text,
              },
            ]}
            numberOfLines={1}
          >
            {dosage.medicineName}
            {"  –  "}
            {dosage.amount}{" "}
            {t(baseUnitToSingularShortForm[dosage.medicineBaseUnit], {
              count: dosage.amount,
            })}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

function UnscheduledMeasurement({
  measurement,
  loadUnscheduledRecords,
  handleLongPress,
  isDisabled,
}: {
  measurement: UnscheduledMeasurementInfo;
  bottomBorder: boolean;
  loadUnscheduledRecords: () => void;
  handleLongPress: (measurement: UnscheduledMeasurementInfo) => void;
  isDisabled: boolean;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const db = useSQLiteContext();

  const [optionsOpened, setOptionsOpened] = React.useState<boolean>(false);

  const handleOptionsToggle = () => {
    setOptionsOpened(!optionsOpened);
  };

  const handleDelete = async () => {
    await dbDeleteUnscheduledMeasurementRecord(
      db,
      measurement.measurementRecordId,
    );
    loadUnscheduledRecords();
  };

  // todo: remove
  const renderOptions = () => (
    <TouchableOpacity
      style={[styles.optionsOverlay, { zIndex: 1, position: "absolute" }]}
      onPress={handleOptionsToggle}
    >
      <TouchableOpacity
        style={[styles.optionsButton, { backgroundColor: theme.colors.error }]}
        onPress={handleDelete}
      >
        <Text
          style={[
            styles.optionsButtonText,
            { color: theme.colors.textOnPrimary },
          ]}
        >
          {t("Delete")}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.optionsButton,
          { backgroundColor: theme.colors.primary },
        ]}
        onPress={handleOptionsToggle}
      >
        <Text
          style={[
            styles.optionsButtonText,
            { color: theme.colors.textOnPrimary },
          ]}
        >
          {t("Cancel")}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View>
      {optionsOpened && renderOptions()}
      <TouchableOpacity
        key={measurement.measurementRecordId}
        style={[
          styles.scheduleItem,
          {
            filter: optionsOpened ? "blur(4px), opacity(50%)" : "",
          },
        ]}
        onLongPress={(e) => {
          if (isDisabled) {
            e.stopPropagation();
          } else {
            handleLongPress(measurement);
          }
        }}
      >
        <View style={[styles.scheduleContent, { flex: 5 }]}>
          <Text
            style={[
              styles.unscheduledContentText,
              {
                color: theme.colors.text,
              },
            ]}
            numberOfLines={1}
          >
            {measurement.assessmentName}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

function ScheduledDosage({
  dosage,
  isDone,
  handleClick,
  handleLongPress,
  isDisabled,
}: {
  dosage: ScheduledDosageInfo;
  isDone: boolean;
  bottomBorder: boolean;
  handleClick: (dosage: ScheduledDosageInfo) => void;
  handleLongPress: (dosage: ScheduledDosageInfo) => void;
  isDisabled: boolean;
}) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <TouchableOpacity
      style={[styles.scheduleItem]}
      onPress={(e) => {
        if (isDisabled) {
          e.stopPropagation();
        } else {
          handleClick(dosage);
        }
      }}
      onLongPress={(e) => {
        if (isDisabled) {
          e.stopPropagation();
        } else {
          handleLongPress(dosage);
        }
      }}
    >
      <View style={[styles.scheduleContent, { flex: 5 }]}>
        <Text
          style={[
            styles.contentText,
            {
              color: theme.colors.text,
            },
          ]}
          numberOfLines={1}
        >
          {dosage.medicineName}
          {"  –  "}
          {dosage.amount}{" "}
          {t(baseUnitToSingularShortForm[dosage.medicineBaseUnit], {
            count: dosage.amount,
          })}
        </Text>
        {isDone ? (
          <Ionicons
            name="checkmark-circle"
            size={24}
            color={theme.colors.success}
          />
        ) : (
          <Ionicons
            name="ellipse"
            size={24}
            color={theme.colors.textTertiary}
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

function ScheduledMeasurement({
  measurement,
  isDone,
  handleClick,
  handleLongPress,
  isDisabled,
}: {
  measurement: ScheduledMeasurementInfo;
  isDone: boolean;
  bottomBorder: boolean;
  handleClick: (measurement: ScheduledMeasurementInfo) => void;
  handleLongPress: (measurement: ScheduledMeasurementInfo) => void;
  isDisabled: boolean;
}) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      style={[styles.scheduleItem]}
      onPress={(e) => {
        if (isDisabled) {
          e.stopPropagation();
        } else {
          handleClick(measurement);
        }
      }}
      onLongPress={(e) => {
        if (isDisabled) {
          e.stopPropagation();
        } else {
          handleLongPress(measurement);
        }
      }}
    >
      <View style={[styles.scheduleContent, { flex: 5 }]}>
        <Text
          style={[
            styles.contentText,
            {
              color: theme.colors.text,
            },
          ]}
          numberOfLines={1}
        >
          {measurement.assessmentName}
        </Text>
        {isDone ? (
          <Ionicons
            name="checkmark-circle"
            size={24}
            color={theme.colors.success}
          />
        ) : (
          <Ionicons
            name="ellipse"
            size={24}
            color={theme.colors.textTertiary}
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

type EntryInfo =
  | ScheduledDosageInfo
  | UnscheduledDosageInfo
  | ScheduledMeasurementInfo
  | UnscheduledMeasurementInfo;

export function Home({
  date,
  groupIdFromNotification,
  showUngroupedLabel,
}: {
  date: Date;
  groupIdFromNotification?: number;
  showUngroupedLabel?: boolean;
}) {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const theme = useTheme();

  const isFuture = React.useMemo(() => {
    return date > getTodayDateOnly();
  }, [date]);

  const [groups, setGroups] = React.useState<Map<number | null, Group>>(
    new Map(),
  );
  const [scheduledDosages, setScheduledDosages] = React.useState<
    Map<number | null, ScheduledDosageInfo[]>
  >(new Map());
  const [unscheduledDosages, setUnscheduledDosages] = React.useState<
    Map<number | null, UnscheduledDosageInfo[]>
  >(new Map());
  const [unscheduledMeasurements, setUnscheduledMeasurements] = React.useState<
    Map<number | null, UnscheduledMeasurementInfo[]>
  >(new Map());
  const [scheduledMeasurements, setScheduledMeasurements] = React.useState<
    Map<number | null, ScheduledMeasurementInfo[]>
  >(new Map());

  const [valueInputOpen, setValueInputOpen] = React.useState<
    | ScheduledMeasurementInfo
    | UnscheduledMeasurementInfo
    | UnscheduledDosageInfo
    | null
  >(null);

  const [isScheduledEmpty, setIsScheduledEmpty] = React.useState<boolean>(true);
  const [isUnscheduledEmpty, setIsUnscheduledEmpty] =
    React.useState<boolean>(true);
  const [areGroupsEmpty, setAreGroupsEmpty] = React.useState<boolean>(true);

  const scrollViewRef = React.useRef<React.ComponentRef<ScrollView>>(null);
  const groupIdToPositionRef = React.useRef<Map<number, number>>(new Map());

  const [openedEntry, setOpenedEntry] = React.useState<EntryInfo | null>(null);
  const [deleteRecordDialogOpen, setDeleteRecordDialogOpen] =
    React.useState<boolean>(false);

  const loadGroups = React.useCallback(async () => {
    const groups = await dbGetGroups(db);
    const idToGroup = new Map();
    groups.forEach((g) => {
      idToGroup.set(g.dbId, g);
    });
    setGroups(idToGroup);
  }, [db]);

  const dailyScheduleFilter = React.useCallback(
    (s: AssessmentSchedule | MedicineSchedule): boolean => {
      if (s.freq.intervalUnit === IntervalUnit.day) {
        const dayDiff = dayDifference(date, s.startDate);
        if (dayDiff % s.freq.intervalLength !== 0) {
          return true;
        }
      }
      return false;
    },
    [date],
  );

  const weeklyScheduleFilter = React.useCallback(
    (s: AssessmentSchedule | MedicineSchedule, offset: number) => {
      if (s.freq.intervalUnit === IntervalUnit.week) {
        const startDayWeekday = getWeekday(s.startDate);
        const startDayWeekStart = getShiftedDateOnly(
          s.startDate,
          -startDayWeekday,
        );
        const dayDiff = dayDifference(date, startDayWeekStart);
        if ((dayDiff - offset) % (7 * s.freq.intervalLength) !== 0) {
          return true;
        }
      }
      return false;
    },
    [date],
  );

  const loadScheduledDosages = React.useCallback(async () => {
    const result = await dbGetMedicineSchedules(db);
    const schedulesOverlapping = result.filter((s) => {
      const timeMatch =
        s.startDate <= date && (!s.endDate || (s.endDate && date <= s.endDate));
      return timeMatch;
    });

    let newIsEmpty = true;
    let newAreGroupsEmpty = true;

    const dosageRecords = await dbGetScheduledDosageRecords(db, date, date);

    let newScheduledDosages = new Map<number | null, ScheduledDosageInfo[]>();
    for (const s of schedulesOverlapping) {
      if (dailyScheduleFilter(s)) {
        continue;
      }

      for (const dosage of s.dosages) {
        if (weeklyScheduleFilter(s, dosage.offset)) {
          continue;
        }
        const groupId = dosage.groupId;
        const groupDosages = newScheduledDosages.get(groupId) || [];
        const dosageRecord = dosageRecords.find(
          (dr) =>
            dr.medicineScheduleId === s.dbId && dr.dosageIndex === dosage.index,
        );
        groupDosages.push(
          new ScheduledDosageInfo(
            s.medicine.dbId,
            s.medicine.name,
            s.medicine.baseUnit,
            s.medicine.activeIngredients,
            dosage.amount,
            dosage.index,
            s.dbId,
            dosageRecord?.dbId ?? null,
            groupId,
            dosageRecord?.recordDatetime ?? null,
          ),
        );
        newIsEmpty = false;
        if (groupId !== null) {
          newAreGroupsEmpty = false;
        }
        newScheduledDosages.set(groupId, groupDosages);
      }
    }
    setScheduledDosages(newScheduledDosages);
    if (!newIsEmpty) setIsScheduledEmpty(newIsEmpty);
    if (!newAreGroupsEmpty) setAreGroupsEmpty(newAreGroupsEmpty);
  }, [date, db, dailyScheduleFilter, weeklyScheduleFilter]);

  const loadScheduledMeasurements = React.useCallback(async () => {
    const result = await dbGetAssessmentSchedules(db);
    const schedulesOverlapping = result.filter((s) => {
      const timeMatch =
        s.startDate <= date && (!s.endDate || (s.endDate && date <= s.endDate));
      return timeMatch;
    });

    let newIsEmpty = true;
    let newAreGroupsEmpty = true;

    const measurementRecords = await dbGetScheduledMeasurementRecords(
      db,
      date,
      date,
    );

    let newScheduledMeasurements = new Map<
      number | null,
      ScheduledMeasurementInfo[]
    >();
    for (const s of schedulesOverlapping) {
      if (dailyScheduleFilter(s)) {
        continue;
      }
      for (const measurement of s.measurements) {
        if (weeklyScheduleFilter(s, measurement.offset)) {
          continue;
        }

        const groupId = measurement.groupId;
        const groupMeasurements = newScheduledMeasurements.get(groupId) || [];
        const measurementRecord = measurementRecords.find(
          (mr) =>
            mr.assessmentScheduleId === s.dbId &&
            mr.measurementIndex === measurement.index,
        );
        const measurementRecordId = measurementRecord
          ? measurementRecord.dbId
          : null;
        groupMeasurements.push(
          new ScheduledMeasurementInfo(
            s.assessment.name,
            s.assessment.type,
            measurementRecord ? measurementRecord.value : null,
            s.assessment.valueDomain,
            measurement.index,
            s.dbId,
            measurementRecordId,
            groupId,
            measurementRecord ? measurementRecord.recordDatetime : null,
          ),
        );
        newIsEmpty = false;
        if (groupId !== null) {
          newAreGroupsEmpty = false;
        }
        newScheduledMeasurements.set(groupId, groupMeasurements);
      }
    }
    setScheduledMeasurements(newScheduledMeasurements);
    if (!newIsEmpty) setIsScheduledEmpty(newIsEmpty);
    if (!newAreGroupsEmpty) setAreGroupsEmpty(newAreGroupsEmpty);
  }, [date, db, dailyScheduleFilter, weeklyScheduleFilter]);

  const loadUnscheduledDosageRecords = React.useCallback(async () => {
    const unscheduledDosageRecords = await dbGetUnscheduledDosageRecords(
      db,
      date,
      date,
    );

    const medicinesMap = new Map<number, Medicine>();
    const medicines = await dbGetMedicines(db);
    medicines.forEach((m) => {
      medicinesMap.set(m.dbId, m);
    });

    let newIsEmpty = true;
    let newAreGroupsEmpty = true;
    const newUnscheduledDosageInfos = new Map();
    unscheduledDosageRecords.map((dr) => {
      const groupDosages = newUnscheduledDosageInfos.get(dr.groupId) || [];
      const m = medicinesMap.get(dr.medicineId);
      if (m) {
        groupDosages.push(
          new UnscheduledDosageInfo(
            m.dbId,
            m.name,
            m.baseUnit,
            m.activeIngredients,
            dr.groupId,
            dr.amount,
            dr.dbId,
            dr.recordDatetime,
          ),
        );
        newIsEmpty = false;
        if (dr.groupId !== null) {
          newAreGroupsEmpty = false;
        }
      }
      newUnscheduledDosageInfos.set(dr.groupId, groupDosages);
    });

    if (!newIsEmpty) setIsUnscheduledEmpty(newIsEmpty);
    if (!newAreGroupsEmpty) setAreGroupsEmpty(newAreGroupsEmpty);

    setUnscheduledDosages(newUnscheduledDosageInfos);
  }, [date, db]);

  const loadUnscheduledMeasurementRecords = React.useCallback(async () => {
    const unscheduledMeasurementRecords =
      await dbGetUnscheduledMeasurementRecords(db, date, date);

    const assessmentsMap = new Map<number, Assessment>();
    const assessments = await dbGetAssessments(db);
    assessments.forEach((a) => {
      assessmentsMap.set(a.dbId, a);
    });

    let newIsEmpty = true;
    let newAreGroupsEmpty = true;
    const newUnscheduledMeasurementInfos = new Map();
    unscheduledMeasurementRecords.map((mr) => {
      const groupDosages = newUnscheduledMeasurementInfos.get(mr.groupId) || [];
      const a = assessmentsMap.get(mr.assessmentId);
      if (a) {
        groupDosages.push(
          new UnscheduledMeasurementInfo(
            a.dbId,
            a.name,
            a.type,
            mr.groupId,
            mr.value,
            a.valueDomain,
            mr.dbId,
            mr.recordDatetime,
          ),
        );
        newIsEmpty = false;
        if (mr.groupId !== null) {
          newAreGroupsEmpty = false;
        }
      }
      newUnscheduledMeasurementInfos.set(mr.groupId, groupDosages);
    });

    if (!newIsEmpty) setIsUnscheduledEmpty(newIsEmpty);
    if (!newAreGroupsEmpty) setAreGroupsEmpty(newAreGroupsEmpty);

    setUnscheduledMeasurements(newUnscheduledMeasurementInfos);
  }, [date, db]);

  useFocusEffect(
    React.useCallback(() => {
      loadGroups();
      loadScheduledDosages();
      loadUnscheduledDosageRecords();
      loadScheduledMeasurements();
      loadUnscheduledMeasurementRecords();
    }, [
      loadGroups,
      loadScheduledDosages,
      loadUnscheduledDosageRecords,
      loadScheduledMeasurements,
      loadUnscheduledMeasurementRecords,
    ]),
  );

  React.useEffect(() => {
    if (groupIdFromNotification) {
      const timer = setTimeout(() => {
        if (scrollViewRef.current) {
          scrollViewRef.current?.scrollTo({
            y: groupIdToPositionRef.current.get(groupIdFromNotification),
            animated: true,
          });
        }
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [date, groupIdFromNotification]);

  const handleDosageClick = async (dosage: ScheduledDosageInfo) => {
    if (dosage.dosageRecordId) {
      await dbDeleteScheduledDosageRecord(db, dosage.dosageRecordId);
    } else {
      await dbInsertScheduledDosageRecord(db, {
        medicineScheduleId: dosage.scheduleId,
        date,
        dosageIndex: dosage.index,
      });
    }
    await loadScheduledDosages();

    if (dosage.groupId) {
      let allInGroupDone = true;
      for (const di of scheduledDosages.get(dosage.groupId) ?? []) {
        if (di.dosageRecordId === null) {
          allInGroupDone = false;
        }
      }
      if (allInGroupDone) {
        cancelGroupNotification(dosage.groupId);
      } else {
        const group = groups.get(dosage.groupId);
        if (group) {
          if (group.reminderTime && group.isReminderOn) {
            scheduleGroupNotification({
              reminderTime: group.reminderTime,
              dbId: dosage.groupId,
              name: group.name,
            });
          }
        }
      }
    }
  };

  const handleEntryLongPress = (entryInfo: EntryInfo) => {
    setOpenedEntry(entryInfo);
  };

  const handleScheduledMeasurementClick = (
    measurement: ScheduledMeasurementInfo,
  ) => {
    setValueInputOpen(measurement);
  };

  const handleValueInputCancel = () => {
    setValueInputOpen(null);
  };

  const handleValueInputSave = async (value: AssessmentValue | number) => {
    if (valueInputOpen instanceof ScheduledMeasurementInfo) {
      if (valueInputOpen.measurementRecordId) {
        await dbDeleteScheduledMeasurementRecord(
          db,
          valueInputOpen.measurementRecordId,
        );
      }
      sortArrayMeasurementValue(value, valueInputOpen.valueDomain);
      await dbInsertScheduledMeasurementRecord(db, {
        date,
        assessmentScheduleId: valueInputOpen.assessmentScheduleId,
        measurementIndex: valueInputOpen.index,
        value,
      });
      await loadScheduledMeasurements();
    } else if (valueInputOpen instanceof UnscheduledMeasurementInfo) {
      if (valueInputOpen.measurementRecordId) {
        await dbDeleteUnscheduledMeasurementRecord(
          db,
          valueInputOpen.measurementRecordId,
        );
      }
      sortArrayMeasurementValue(value, valueInputOpen.valueDomain);
      const { dbId, recordDatetime } =
        await dbInsertUnscheduledMeasurementRecord(db, {
          date,
          assessmentId: valueInputOpen.assessmentId,
          value,
          group: valueInputOpen.groupId,
        });
      setOpenedEntry(
        new UnscheduledMeasurementInfo(
          valueInputOpen.assessmentId,
          valueInputOpen.assessmentName,
          valueInputOpen.assessmentType,
          valueInputOpen.groupId,
          value,
          valueInputOpen.valueDomain,
          dbId,
          recordDatetime,
        ),
      );
      await loadUnscheduledMeasurementRecords();
    } else if (
      valueInputOpen instanceof UnscheduledDosageInfo &&
      typeof value === "number"
    ) {
      if (valueInputOpen.dosageRecordId) {
        await dbDeleteUnscheduledDosageRecord(
          db,
          valueInputOpen.dosageRecordId,
        );
      }
      const { dbId, recordDatetime } = await dbInsertUnscheduledDosageRecord(
        db,
        {
          date,
          medicineId: valueInputOpen.medicineId,
          dosageAmount: value,
          group: valueInputOpen.groupId,
        },
      );
      setOpenedEntry(
        new UnscheduledDosageInfo(
          valueInputOpen.medicineId,
          valueInputOpen.medicineName,
          valueInputOpen.medicineBaseUnit,
          valueInputOpen.medicineActiveIngredients,
          valueInputOpen.groupId,
          value,
          dbId,
          recordDatetime,
        ),
      );
      await loadUnscheduledDosageRecords();
    }
    setValueInputOpen(null);
  };

  const handleValueInputClear = async () => {
    if (valueInputOpen instanceof ScheduledMeasurementInfo) {
      if (valueInputOpen.measurementRecordId) {
        await dbDeleteScheduledMeasurementRecord(
          db,
          valueInputOpen.measurementRecordId,
        );
      }
      await loadScheduledMeasurements();
    }
    setValueInputOpen(null);
  };

  const getScheduledDosages = (groupId?: number) =>
    scheduledDosages.get(groupId ?? null);
  const getScheduledMeasurements = (groupId?: number) =>
    scheduledMeasurements.get(groupId ?? null);

  const renderScheduled = (group?: Group) => {
    const dosages = getScheduledDosages(group?.dbId);
    const measurements = getScheduledMeasurements(group?.dbId);
    return (
      <>
        {dosages && (
          <>
            {FF_SHOW_CARD_SUBTITLES && (
              <Text
                style={[
                  styles.modeLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Scheduled medicines")}
              </Text>
            )}
            {dosages.map((di, idx) => (
              <View key={pair(di.scheduleId, di.index)}>
                <ScheduledDosage
                  dosage={di}
                  isDone={di.dosageRecordId !== null}
                  bottomBorder={idx !== dosages.length - 1}
                  handleClick={handleDosageClick}
                  handleLongPress={handleEntryLongPress}
                  isDisabled={isFuture}
                />
                {idx < dosages.length - 1 && (
                  <View
                    style={[
                      styles.separtorLine,
                      { backgroundColor: theme.colors.border },
                    ]}
                  ></View>
                )}
              </View>
            ))}
          </>
        )}
        {measurements && (
          <>
            {FF_SHOW_CARD_SUBTITLES && (
              <Text
                style={[
                  styles.modeLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Scheduled assessments")}
              </Text>
            )}
            {measurements.map((mi, idx) => (
              <View key={pair(mi.assessmentScheduleId, mi.index)}>
                <ScheduledMeasurement
                  measurement={mi}
                  isDone={mi.value !== null}
                  bottomBorder={idx !== measurements.length - 1}
                  handleClick={handleScheduledMeasurementClick}
                  handleLongPress={handleEntryLongPress}
                  isDisabled={isFuture}
                />
                {idx < measurements.length - 1 && (
                  <View
                    style={[
                      styles.separtorLine,
                      { backgroundColor: theme.colors.border },
                    ]}
                  ></View>
                )}
              </View>
            ))}
          </>
        )}
      </>
    );
  };

  const getUnscheduledDosages = (groupId?: number) =>
    unscheduledDosages.get(groupId ?? null);

  const getUnscheduledMeasurements = (groupId?: number) =>
    unscheduledMeasurements.get(groupId ?? null);

  const renderUnscheduled = (group?: Group) => {
    const dosages = getUnscheduledDosages(group?.dbId);
    const measurements = getUnscheduledMeasurements(group?.dbId);
    return (
      <>
        {dosages && (
          <>
            {FF_SHOW_CARD_SUBTITLES && (
              <Text
                style={[
                  styles.modeLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Unscheduled medicines")}
              </Text>
            )}
            {dosages.map((di, idx) => (
              <View key={di.dosageRecordId}>
                <UnscheduledDosage
                  dosage={di}
                  bottomBorder={idx !== dosages.length - 1}
                  handleLongPress={handleEntryLongPress}
                  isDisabled={isFuture}
                />
                {idx < dosages.length - 1 && (
                  <View
                    style={[
                      styles.separtorLine,
                      { backgroundColor: theme.colors.border },
                    ]}
                  ></View>
                )}
              </View>
            ))}
          </>
        )}
        {measurements && (
          <>
            {FF_SHOW_CARD_SUBTITLES && (
              <Text
                style={[
                  styles.modeLabel,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Unscheduled assessments")}
              </Text>
            )}
            {measurements.map((di, idx) => (
              <View key={di.measurementRecordId}>
                <UnscheduledMeasurement
                  measurement={di}
                  bottomBorder={idx !== measurements.length - 1}
                  loadUnscheduledRecords={loadUnscheduledMeasurementRecords}
                  handleLongPress={handleEntryLongPress}
                  isDisabled={isFuture}
                />
                {idx < measurements.length - 1 && (
                  <View
                    style={[
                      styles.separtorLine,
                      { backgroundColor: theme.colors.border },
                    ]}
                  />
                )}
              </View>
            ))}
          </>
        )}
      </>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
        {t("Nothing planned for selected day")}
      </Text>
    </View>
  );

  const handleBottomSheetClose = () => {
    setOpenedEntry(null);
  };

  const handleBottomSheetDeleteRequest = () => {
    setDeleteRecordDialogOpen(true);
  };

  const handleBottomSheetDelete = async () => {
    if (openedEntry instanceof UnscheduledMeasurementInfo) {
      await dbDeleteUnscheduledMeasurementRecord(
        db,
        openedEntry.measurementRecordId,
      );
      await loadUnscheduledMeasurementRecords();
    } else if (openedEntry instanceof UnscheduledDosageInfo) {
      await dbDeleteUnscheduledDosageRecord(db, openedEntry.dosageRecordId);
      await loadUnscheduledDosageRecords();
    }
    setDeleteRecordDialogOpen(false);
    setOpenedEntry(null);
  };

  const getDeleteMessage = (): string => {
    let message = t("Do you want to remove the record?");
    return message;
  };

  const handleBottomSheetChanageValueRequest = () => {
    if (
      openedEntry instanceof UnscheduledDosageInfo ||
      openedEntry instanceof UnscheduledMeasurementInfo
    ) {
      setValueInputOpen(openedEntry);
    }
  };

  const renderBottomSheet = () => {
    if (openedEntry === null) {
      return "";
    } else if (openedEntry instanceof ScheduledMeasurementInfo) {
      return (
        <ScheduledMeasurementBottomSheet
          measurement={openedEntry}
          onClose={handleBottomSheetClose}
        />
      );
    } else if (openedEntry instanceof UnscheduledMeasurementInfo) {
      return (
        <UnscheduledMeasurementBottomSheet
          measurement={openedEntry}
          onChangeValue={handleBottomSheetChanageValueRequest}
          onDelete={handleBottomSheetDeleteRequest}
          onClose={handleBottomSheetClose}
        />
      );
    } else if (openedEntry instanceof ScheduledDosageInfo) {
      return (
        <ScheduledDosageBottomSheet
          dosage={openedEntry}
          onClose={handleBottomSheetClose}
        />
      );
    } else if (openedEntry instanceof UnscheduledDosageInfo) {
      return (
        <UnscheduledDosageBottomSheet
          dosage={openedEntry}
          onChangeValue={handleBottomSheetChanageValueRequest}
          onDelete={handleBottomSheetDeleteRequest}
          onClose={handleBottomSheetClose}
        />
      );
    }
    return "";
  };

  const renderValueInputDialog = () => {
    if (valueInputOpen === null) {
      return "";
    }

    let title = "";
    let valueDomain = null;
    let valueType = ValueType.Numeric;
    let initialValue = null;

    let numberStepperAllowFractions = false;

    if (
      valueInputOpen instanceof UnscheduledMeasurementInfo ||
      valueInputOpen instanceof ScheduledMeasurementInfo
    ) {
      title = valueInputOpen.assessmentName;
      valueDomain = valueInputOpen.valueDomain;
      initialValue = valueInputOpen.value;
      valueType = valueInputOpen.assessmentType;
    } else if (valueInputOpen instanceof UnscheduledDosageInfo) {
      title = baseUnitToDoseHeader(valueInputOpen.medicineBaseUnit);
      valueDomain = new NumericValueDomain(
        MIN_DOSAGE_AMOUNT,
        MAX_DOSAGE_AMOUNT,
        true,
        NumericInputType.Stepper,
      );
      initialValue = valueInputOpen.amount;
      valueType = ValueType.Numeric;
      numberStepperAllowFractions = true;
    }

    let handleClear = null;
    if (valueInputOpen instanceof ScheduledMeasurementInfo) {
      handleClear = handleValueInputClear;
    }

    return (
      <ValueInputDialog
        title={title}
        valueType={valueType}
        valueDomain={valueDomain}
        initialValue={initialValue}
        onCancel={handleValueInputCancel}
        onSave={handleValueInputSave}
        onClear={handleClear}
        numberStepperAllowFractions={numberStepperAllowFractions}
      />
    );
  };

  return (
    <>
      <ConfirmationDialog
        visible={deleteRecordDialogOpen}
        title={t("Confirm delete")}
        message={getDeleteMessage()}
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        onConfirm={handleBottomSheetDelete}
        onCancel={() => setDeleteRecordDialogOpen(false)}
      />

      {renderValueInputDialog()}

      {renderBottomSheet()}

      <ScrollView style={styles.list} ref={scrollViewRef}>
        {[...groups.values()].map(
          (group) =>
            (getUnscheduledDosages(group.dbId) ||
              getScheduledDosages(group.dbId) ||
              getUnscheduledMeasurements(group.dbId) ||
              getScheduledMeasurements(group.dbId)) && (
              <FlickerView
                flicker={group.dbId === groupIdFromNotification}
                key={group.dbId}
                style={[
                  styles.groupContainer,
                  isFuture ? styles.disabledElement : {},
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.card,
                  },
                ]}
                onLayout={(e) =>
                  groupIdToPositionRef.current.set(
                    group.dbId,
                    e.nativeEvent.layout.y,
                  )
                }
              >
                <Text
                  style={[styles.headerLabel, { color: theme.colors.text }]}
                >
                  {group.name}
                </Text>
                {renderScheduled(group)}
                {renderUnscheduled(group)}
              </FlickerView>
            ),
        )}
        {(getUnscheduledDosages() ||
          getScheduledDosages() ||
          getUnscheduledMeasurements() ||
          getScheduledMeasurements()) && (
          <FlickerView
            key={-1}
            style={[
              styles.groupContainer,
              isFuture ? styles.disabledElement : {},
              {
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.card,
              },
            ]}
          >
            {!areGroupsEmpty && showUngroupedLabel && (
              <Text style={[styles.headerLabel, { color: theme.colors.text }]}>
                {t("Ungrouped")}
              </Text>
            )}
            {renderScheduled()}
            {renderUnscheduled()}
          </FlickerView>
        )}
        {isScheduledEmpty && isUnscheduledEmpty && renderEmptyState()}
        <View style={styles.bottomMarginContainer}></View>
      </ScrollView>
    </>
  );
}

const COMMON_CONTENT_TEXT: StyleProp<TextStyle> = {
  fontSize: 16,
  fontWeight: 400,
};

const styles = StyleSheet.create({
  list: {
    padding: 18,
  },
  disabledElement: {
    filter: "opacity(50%)",
  },
  scheduleItem: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 2,
    alignItems: "center",
    margin: 1,
  },
  headerLabel: {
    fontSize: 19,
    fontWeight: "500",
    alignSelf: "center",
  },
  modeLabel: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 3,
    marginTop: 10,
    alignSelf: "center",
  },
  scheduleContent: {
    flex: 1,
    padding: 16,
    flexDirection: "row",
    gap: 5,
    justifyContent: "space-between",
  },
  groupContainer: {
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 8,
    marginBottom: 18,
    borderWidth: 0.8,
  },
  bottomMarginContainer: {
    height: 92,
    width: "100%",
  },
  contentText: {
    ...COMMON_CONTENT_TEXT,
    marginBottom: 4,
    maxWidth: "85%",
  },
  unscheduledContentText: {
    ...COMMON_CONTENT_TEXT,
    marginBottom: 4,
    maxWidth: "100%",
  },
  emptyContainer: {
    alignItems: "center",
    padding: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
  },
  optionsOverlay: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: "rgba(255, 0, 0, 0.0)",
    justifyContent: "space-around",
    alignItems: "center",
    borderWidth: 0,
    borderColor: "red",
  },
  optionsButton: {
    borderRadius: 40,
    minWidth: "25%",
    minHeight: 35,
    justifyContent: "center",
  },
  optionsButtonText: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
  },
  separtorLine: {
    height: 2,
    marginHorizontal: 10,
  },
});
