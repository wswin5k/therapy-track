import { dayDifference } from "../../dateOnlyUtils";
import { IntervalUnit } from "../../models/Frequency";
import { isLessOrEqualDate } from "../utils";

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

export function checkForGroupConflictsWithSchedules(
  existingSchedules: ScheduleI[],
  freq: FrequencyI,
  measurements: MeasurementI[],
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
