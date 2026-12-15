import { test, expect } from "@jest/globals";
import { IntervalUnit } from "../src/models/Frequency";
import {
  checkForRecordsWithRecordConflicts,
  checkForRecordsWithSchedulesConflicts,
  checkForSchedulesWithScheduleConflicts,
} from "../src/navigation/screens/groupConflictCheckers";

function areSetsEqual<T>(a: Set<T>, b: Set<T>): boolean {
  return a.symmetricDifference(b).size === 0;
}

// ---------------------------------------
// - checkForGroupConflictsWithSchedules -
// ---------------------------------------

test("overlapping infinite schedules: every one day, offset 0, every 4 days, offset 2", () => {
  const groupId = 0;
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.day,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 0 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 17),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping infinite schedules: every 8 days, offset 4, every 4 days, offset 0", () => {
  const groupId = 1;
  const es = {
    startDate: new Date(2026, 11, 19),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.day,
      intervalLength: 8,
    },
    measurements: [{ groupId: groupId, offset: 0 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 15),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping infinite schedules: every saturday, every 4 days", () => {
  // 19 26 33
  // 11 19 23 27 31 35
  const groupId = null;
  const es = {
    startDate: new Date(2026, 11, 17),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 5 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 7),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping finite schedules: every one week, offset 0, every 4 days, offset 2", () => {
  // 0 7 14 <end> 21...
  // 2 6 10 14 <end>...
  const groupId = null;
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: new Date(2026, 11, 30),
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 0 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 17),
    new Date(2026, 11, 30),
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("non-overlapping infinite schedules: every seven days, offset 0, every one week, offset 0+1", () => {
  // 1, 8, 15, 22...
  // 0, 7, 14, 21...
  const groupId = 7;
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.day,
      intervalLength: 7,
    },
    measurements: [{ groupId: groupId, offset: 0 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 16),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});

test("overlapping finite schedules: every saturday, every 4 days", () => {
  // 19 26 33
  // 11 15 19 23 27 31 35
  const groupId = null;
  const es = {
    startDate: new Date(2026, 11, 17),
    endDate: new Date(2026, 11, 31),
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 5 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 11),
    new Date(2026, 11, 31),
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping finite schedules: every tuesday, every 4 days", () => {
  // 22 29 36
  // 10 14 18 22 26 30
  const groupId = null;
  const es = {
    startDate: new Date(2026, 11, 19),
    endDate: new Date(2026, 11, 31),
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 1 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 10),
    new Date(2026, 11, 31),
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("non-overlapping finite schedules: every tuesday, every 4 days", () => {
  // 22 29
  // 11 15 19 23 27 31
  const groupId = null;
  const es = {
    startDate: new Date(2026, 11, 19),
    endDate: new Date(2026, 11, 31),
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 1 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 11),
    new Date(2026, 11, 31),
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});

test("non-overlapping finite schedules: every one week, offset 0, every 4 days, offset 2, end before overlap", () => {
  const groupId = null;
  // 0 7 <end> 14 21...
  // 2 6 10 14 <end>...
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: new Date(2026, 11, 25),
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 1 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 0 }],
    new Date(2026, 11, 17),
    new Date(2026, 11, 30),
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});

test("overlapping infinite schedules, but different groupId: every one day, offset 0, every 4 days, offset 2", () => {
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.day,
      intervalLength: 1,
    },
    measurements: [{ groupId: 0, offset: 0 }],
  };

  const conflicitngGroupIds = checkForSchedulesWithScheduleConflicts(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: null, offset: 0 }],
    new Date(2026, 11, 17),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});

// --------------------------------
// - checkForConflictsWithRecords -
// --------------------------------

test("overlapping record with schedule, every 4 days", () => {
  const groupId = 2;
  const record = {
    date: new Date(2026, 11, 19),
    groupId: groupId,
  };

  const conflicitngGroupIds = checkForRecordsWithSchedulesConflicts(
    [record],
    [
      {
        freq: {
          intervalUnit: IntervalUnit.day,
          intervalLength: 4,
        },
        measurements: [{ groupId: groupId, offset: 0 }],
        startDate: new Date(2026, 11, 15),
        endDate: null,
      },
    ],
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping record with schedule, every two weeks, offset: 2", () => {
  // schedule: 2, 16, 30
  const groupId = null;
  const record1 = {
    date: new Date(2026, 11, 8),
    groupId: groupId,
  };
  const record2 = {
    date: new Date(2026, 11, 16),
    groupId: groupId,
  };

  const conflicitngGroupIds = checkForRecordsWithSchedulesConflicts(
    [record1, record2],
    [
      {
        freq: {
          intervalUnit: IntervalUnit.week,
          intervalLength: 2,
        },
        measurements: [{ groupId: groupId, offset: 2 }],
        startDate: new Date(2026, 11, 1),
        endDate: null,
      },
    ],
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("non-overlapping record with schedule, outside of timerange", () => {
  // schedule: 2, 16, 30
  const groupId = null;
  const record1 = {
    date: new Date(2026, 10, 8),
    groupId: groupId,
  };

  const conflicitngGroupIds = checkForRecordsWithSchedulesConflicts(
    [record1],
    [
      {
        freq: {
          intervalUnit: IntervalUnit.week,
          intervalLength: 2,
        },
        measurements: [{ groupId: groupId, offset: 2 }],
        startDate: new Date(2026, 11, 1),
        endDate: new Date(2026, 11, 16),
      },
    ],
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});

// --------------------------------------
// - checkForRecordsWithRecordConflicts -
// --------------------------------------

test("checkForRecordsWithRecordConflicts: same date and group id", () => {
  const groupId = null;
  const record1 = {
    date: new Date(2026, 10, 8),
    groupId: groupId,
  };

  const conflicitngGroupIds = checkForRecordsWithRecordConflicts([record1], {
    date: new Date(2026, 10, 8),
    groupId: groupId,
  });

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("checkForRecordsWithRecordConflicts: different date and same group id", () => {
  const groupId = 2;
  const record1 = {
    date: new Date(2026, 10, 9),
    groupId: groupId,
  };

  const conflicitngGroupIds = checkForRecordsWithRecordConflicts([record1], {
    date: new Date(2026, 10, 8),
    groupId: groupId,
  });

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});

test("checkForRecordsWithRecordConflicts: different date and group id", () => {
  const record1 = {
    date: new Date(2026, 10, 1),
    groupId: 3,
  };

  const conflicitngGroupIds = checkForRecordsWithRecordConflicts([record1], {
    date: new Date(2026, 10, 8),
    groupId: 2,
  });

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});
