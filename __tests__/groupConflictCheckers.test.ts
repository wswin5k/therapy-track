import { test, expect } from "@jest/globals";
import { IntervalUnit } from "../src/models/Frequency";
import { checkForGroupConflictsWithSchedules } from "../src/navigation/screens/groupConflictCheckers";

function areSetsEqual<T>(a: Set<T>, b: Set<T>): boolean {
  return a.symmetricDifference(b).size === 0;
}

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

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 2 }],
    new Date(2026, 11, 15),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping infinite schedules: every 8 days, offset 6, every 4 days, offset 2", () => {
  const groupId = 1;
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.day,
      intervalLength: 8,
    },
    measurements: [{ groupId: groupId, offset: 6 }],
  };

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 2 }],
    new Date(2026, 11, 15),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([groupId]))).toBe(true);
});

test("overlapping infinite schedules: every one week, offset 0+5, every 4 days, offset 2", () => {
  const groupId = null;
  const es = {
    startDate: new Date(2026, 11, 15),
    endDate: null,
    freq: {
      intervalUnit: IntervalUnit.week,
      intervalLength: 1,
    },
    measurements: [{ groupId: groupId, offset: 0 }],
  };

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 2 }],
    new Date(2026, 11, 10),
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

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 2 }],
    new Date(2026, 11, 15),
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

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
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
    measurements: [{ groupId: groupId, offset: 0 }],
  };

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: groupId, offset: 2 }],
    new Date(2026, 11, 15),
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

  const conflicitngGroupIds = checkForGroupConflictsWithSchedules(
    [es],
    {
      intervalUnit: IntervalUnit.day,
      intervalLength: 4,
    },
    [{ groupId: null, offset: 2 }],
    new Date(2026, 11, 15),
    null,
  );

  expect(areSetsEqual(conflicitngGroupIds, new Set([]))).toBe(true);
});
