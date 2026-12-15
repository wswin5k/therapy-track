import {
  dayDifference,
  getShiftedDateOnly,
  getWeekday,
} from "../../dateOnlyUtils";
import { isEqualDate } from "../utils";
import { IntervalUnit } from "../../models/Frequency";
import { isLessDate, isLessOrEqualDate } from "../utils";

class ArithmeticProgression {
  constructor(
    public start: number,
    public end: number | null,
    public interval: number,
  ) {}
}

interface FrequencyI {
  intervalUnit: IntervalUnit;
  intervalLength: number;
}

interface MeasurementI {
  groupId: number | null;
  offset: number;
}

interface ScheduleI {
  startDate: Date;
  endDate: Date | null;
  measurements: MeasurementI[];
  freq: FrequencyI;
}

export function gcd(a: number, b: number) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b !== 0) {
    [a, b] = [b, a % b];
  }

  return a;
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

interface RecordI {
  date: Date;
  groupId: number | null;
}

export function checkForRecordsWithSchedulesConflicts(
  records: RecordI[],
  schedules: ScheduleI[],
): Set<number | null> {
  const conflicitngGroupIds: Set<number | null> = new Set();
  for (const s of schedules) {
    for (const r of records) {
      if (s.endDate !== null && !isLessOrEqualDate(r.date, s.endDate)) {
        continue;
      }
      if (isLessDate(r.date, s.startDate)) {
        continue;
      }

      for (const m of s.measurements) {
        if (m.groupId !== r.groupId) {
          continue;
        }

        if (s.freq.intervalUnit === IntervalUnit.day) {
          const dayDiff = dayDifference(r.date, s.startDate);
          if (dayDiff % s.freq.intervalLength === 0) {
            conflicitngGroupIds.add(m.groupId);
          }
        } else if (s.freq.intervalUnit === IntervalUnit.week) {
          const startDayWeekday = getWeekday(s.startDate);
          const startDayWeekStart = getShiftedDateOnly(
            s.startDate,
            -startDayWeekday,
          );
          const dayDiff = dayDifference(r.date, startDayWeekStart);
          if ((dayDiff - m.offset) % (7 * s.freq.intervalLength) === 0) {
            conflicitngGroupIds.add(m.groupId);
          }
        }
      }
    }
  }

  return conflicitngGroupIds;
}

export function checkForSchedulesWithScheduleConflicts(
  existingSchedules: ScheduleI[],
  freq: FrequencyI,
  measurements: MeasurementI[],
  startDate: Date,
  endDate: Date | null,
): Set<number | null> {
  const matchingSchedules = existingSchedules.filter((es) => {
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
        : es.freq.intervalLength;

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

    for (const aMeasurement of measurements) {
      for (const bMeasurement of es.measurements) {
        if (aMeasurement.groupId !== bMeasurement.groupId) {
          continue;
        }
        // measurement's offset is a weekday
        let bActualOffset = 0;
        if (es.freq.intervalUnit === IntervalUnit.week) {
          const startDayWeekday = getWeekday(es.startDate);
          bActualOffset = bMeasurement.offset - startDayWeekday;
          if (bActualOffset < 0) {
            bActualOffset += 7;
          }
        }
        let aActualOffset = 0;
        if (freq.intervalUnit === IntervalUnit.week) {
          const startDayWeekday = getWeekday(startDate);
          aActualOffset = aMeasurement.offset - startDayWeekday;
          if (aActualOffset < 0) {
            aActualOffset += 7;
          }
        }

        arithemticProgressionPairs.push({
          infinite: abEnd === null,
          groupId: aMeasurement.groupId,
          aAP: new ArithmeticProgression(
            aStartBaseline + aActualOffset,
            abEnd,
            aIntervalLengthInDays,
          ),
          bAP: new ArithmeticProgression(
            bStartBaseline + bActualOffset,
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

export function checkForRecordsWithRecordConflicts(
  existingRecords: RecordI[],
  record: RecordI,
): Set<number | null> {
  for (const r of existingRecords) {
    if (isEqualDate(r.date, record.date) && record.groupId === r.groupId) {
      return new Set([record.groupId]);
    }
  }
  return new Set();
}
