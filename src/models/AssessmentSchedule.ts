import { castToStringArray } from "../navigation/utils";
import { Frequency } from "./Frequency";
import { AssessmentValue } from "./Records";

export enum ValueType {
  Numeric = "Numeric",
  Boolean = "Boolean",
  Text = "Text",
  SingleSelect = "SingleSelect",
  MultiSelect = "MultiSelect",
}

export enum NumericInputType {
  Keypad = "Keypad",
  Stepper = "Stepper",
}

export class NumericValueDomain {
  constructor(
    public min: number,
    public max: number,
    public areLimitsSet: boolean,
    public inputType: NumericInputType,
  ) {}
}

export class TextValueDomain {
  // todo: camelCase
  constructor(public max_characters: number) {}
}

export class SelectValueDomain {
  constructor(public values: string[]) {}
}

export type ValueDomain =
  NumericValueDomain | SelectValueDomain | TextValueDomain | null;

export class Assessment {
  constructor(
    public name: string,
    public type: ValueType,
    public valueDomain: ValueDomain,
    public createdAt: Date,
    public dbId: number,
  ) {}

  getLabel(groupLabel?: string): string {
    return groupLabel ? `${this.name} – ${groupLabel}` : this.name;
  }
}

export class Measurement {
  constructor(
    public index: number,
    // offset applies only to IntervalUnit.week and means weekday
    // where Mon = 0 ... Sun = 6
    public offset: number,
    public groupId: number | null,
    public dbId: number,
  ) {}
}

export class AssessmentSchedule {
  constructor(
    public assessment: Assessment,
    public startDate: Date,
    public endDate: Date | null,
    public freq: Frequency,
    public measurements: Measurement[],
    public createdAt: Date,
    public dbId: number,
  ) {}
}

export function formatAssessmentValue(
  value: AssessmentValue | null,
  type: ValueType,
): string {
  if (value === null) {
    return "...";
  }
  switch (type) {
    case ValueType.Text:
      return value.toString();
    case ValueType.Numeric:
      return value.toString();
    case ValueType.Boolean:
      return value ? "Yes" : "No";
    case ValueType.SingleSelect:
      return value.toString();
    case ValueType.MultiSelect:
      // uses no-break space U+00A0
      const valueArray = castToStringArray(value);
      return valueArray.length === 0 ? "" : " • " + valueArray.join("\n • ");
  }
}
