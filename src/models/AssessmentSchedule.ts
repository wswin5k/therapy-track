import { Frequency } from "./Frequency";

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
