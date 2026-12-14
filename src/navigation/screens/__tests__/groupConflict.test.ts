import { test, expect, it, jest } from "@jest/globals";
import { checkForGroupConflictsWithSchedules } from "../ScheduleScreens/EditAssessmentScheduleScreen";
import { Frequency, IntervalUnit } from "../../../models/Frequency";

test("adds 1 + 2 to equal 3", () => {
  expect(
    checkForGroupConflictsWithSchedules(
      [],
      new Frequency(IntervalUnit.day, 1, 1),
      new Set([null]),
      new Date(),
      null,
    ),
  ).toBe(true);
});
