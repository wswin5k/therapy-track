import i18next from "i18next";
import { BaseUnit, IngredientAmountUnit } from "../models/MedicineSchedule";
import { ValueType } from "../models/AssessmentSchedule";
import { capitalizeFirstLetter } from "./utils";

export const baseUnitToSingularShortForm: { [key: string]: string } = {
  Tablet: "tablet",
  Capsule: "capsule",
  Ml: "milliliter",
  Teaspoon: "5ml dose",
  Drop: "drop",
  InjectionPen: "injection pen",
  Sachet: "sachet",
  PressOfADosingPump: "pump",
  Vial: "vial",
  PreFilledSyringe: "syringe",
  Gram: "gram",
  Suppository: "suppository",
  Gummy: "gummy",
  Dose: "dose",
};

export const baseUnitToSingularLongForm: { [key: string]: string } = {
  Tablet: "tablet",
  Capsule: "capsule",
  Ml: "milliliter (ml)",
  Teaspoon: "5 milliliters (5ml, teaspoon)",
  Drop: "drop",
  InjectionPen: "injection pen",
  Sachet: "sachet",
  PressOfADosingPump: "press of a dosing pump",
  Vial: "vial",
  PreFilledSyringe: "pre-filled syringe",
  Gram: "gram (g)",
  Suppository: "suppository",
  Gummy: "gummy",
  Dose: "dose",
};

const baseUnitToFormDesignation: { [key: string]: string } = {
  Tablet: "in tablets",
  Capsule: "in capsules",
  Ml: "in liquid",
  Teaspoon: "in liquid",
  Drop: "in drops",
  InjectionPen: "in injection pens",
  Sachet: "in sachets",
  PressOfADosingPump: "from dosing pump",
  Vial: "in vials",
  PreFilledSyringe: "in syringes",
  Gram: "in grams",
  Suppository: "in suppositories",
  Gummy: "in gummies",
  Dose: "in doses",
};

export function baseUnitToUnitSelectionLabel(key: BaseUnit) {
  return capitalizeFirstLetter(baseUnitToSingularLongForm[key]);
}

export function baseUnitToDoseHeader(key: BaseUnit): string {
  return capitalizeFirstLetter(
    i18next.t(baseUnitToSingularShortForm[key], { count: 2 }),
  );
}

export function baseUnitShorFormPlural(key: BaseUnit): string {
  return i18next.t(baseUnitToSingularShortForm[key], { count: 2 });
}

export function baseUnitFormDesignation(key: BaseUnit): string {
  return i18next.t(baseUnitToFormDesignation[key], { count: 2 });
}

export function assessmentTypeToDisplayForm(key: ValueType) {
  const mapping = {
    Numeric: "Number",
    Boolean: "Yes/No",
    SingleSelect: "Single select",
    MultiSelect: "Multiple select",
    Text: "Text",
  };
  return mapping[key];
}

export function ingredientAmountUnitEnumToDisplayForm(
  key: IngredientAmountUnit,
) {
  const mapping = {
    Milligram: "mg",
    Gram: "g",
    Microgram: "µg",
    InternationalUnit: "IU",
    Unit: "unit",
  };
  return mapping[key];
}
