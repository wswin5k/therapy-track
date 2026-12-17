import { baseUnitShorFormPlural } from "../navigation/enumMappings";
import { Frequency } from "./Frequency";

export enum BaseUnit {
  Tablet = "Tablet",
  Capsule = "Capsule",
  Ml = "Ml",
  Teaspoon = "Teaspoon",
  InjectionPen = "InjectionPen",
  Drop = "Drop",
  Sachet = "Sachet",
  PressOfADosingPump = "PressOfADosingPump",
  Vial = "Vial",
  PreFilledSyringe = "PreFilledSyringe",
  Gram = "Gram",
  Suppository = "Suppository",
  Gummy = "Gummy",
  Lozenge = "Lozenge",
  Patch = "Patch",
  Dose = "Dose",
}

export const IAU_MILLIGRAM = "mg";
export const IAU_GRAM = "g";
export const IAU_MICROGRAM = "µg";
export const IAU_INTERNATIONAL_UNIT = "IU";
export const IAU_CENTIGRAM = "cg";
export const IAU_DECIGRAM = "dg";
export const IAU_DECAGRAM = "dag";
export const IAU_HEKTOGRAM = "hg";
export const IAU_KILOGRAM = "kg";

export const PREDEFINED_INGREDIENT_AMOUNT_UNITS = [
  IAU_MILLIGRAM,
  IAU_GRAM,
  IAU_MICROGRAM,
  IAU_INTERNATIONAL_UNIT,
];

export function weightUnitToGramsMultiplier(unit: string): number {
  switch (unit) {
    case IAU_KILOGRAM:
      return 1_000_000_000;
    case IAU_HEKTOGRAM:
      return 100_000_000;
    case IAU_DECAGRAM:
      return 10_000_000;
    case IAU_GRAM:
      return 1_000_000;
    case IAU_DECIGRAM:
      return 100_000;
    case IAU_CENTIGRAM:
      return 10_000;
    case IAU_MILLIGRAM:
      return 1_000;
    case IAU_MICROGRAM:
      return 1;
    default:
      throw Error(`${unit} is not a weight unit.`);
  }
}

export function isWeightUnit(unit: string): boolean {
  return [
    IAU_MICROGRAM,
    IAU_MILLIGRAM,
    IAU_CENTIGRAM,
    IAU_DECIGRAM,
    IAU_GRAM,
    IAU_DECAGRAM,
    IAU_HEKTOGRAM,
    IAU_KILOGRAM,
  ].includes(unit);
}

export function maxWeightUnit(units: string[]): string {
  return [...units].sort(
    (a, b) => weightUnitToGramsMultiplier(b) - weightUnitToGramsMultiplier(a),
  )[0];
}

const ACTIVE_INGREDIENT_SUFFIX = " – active ingredient";

export function stripActiveIngredientSuffix(label: string): string {
  return label.endsWith(ACTIVE_INGREDIENT_SUFFIX)
    ? label.slice(0, -ACTIVE_INGREDIENT_SUFFIX.length)
    : label;
}

export class ActiveIngredient {
  constructor(
    public name: string,
    public amount: number,
    public unit: string,
  ) {}

  getLabel(baseUnitLabel: string): string {
    return `${this.name} (${baseUnitLabel})${ACTIVE_INGREDIENT_SUFFIX}`;
  }
  getLabelWithoutUnit(): string {
    return `${this.name}${ACTIVE_INGREDIENT_SUFFIX}`;
  }
  getUnitLabel(): string {
    return this.unit;
  }
}

export class Medicine {
  constructor(
    public name: string,
    public baseUnit: BaseUnit,
    public activeIngredients: ActiveIngredient[],
    public createdAt: Date,
    public dbId: number,
  ) {}

  activeIngredientsString(): string[] {
    return this.activeIngredients.map(
      (ai) => `${ai.name} ${ai.amount}${ai.unit}`,
    );
  }

  getLabel(): string {
    return this.name;
  }

  getUnitLabel(): string {
    return baseUnitShorFormPlural(this.baseUnit);
  }
}

export class Dosage {
  constructor(
    public amount: number,
    public index: number,
    // offset applies only to IntervalUnit.week and means weekday
    // where Mon = 0 ... Sun = 6
    public offset: number,
    public groupId: number | null = null,
    public dbId: number,
  ) {}
}

export class MedicineSchedule {
  constructor(
    public medicine: Medicine,
    public startDate: Date,
    public endDate: Date | null,
    public freq: Frequency,
    public dosages: Dosage[],
    public createdAt: Date,
    public dbId: number,
  ) {}
}
