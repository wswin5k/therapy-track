import i18next from "i18next";
import { BaseUnit } from "../models/MedicineSchedule";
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
  Lozenge: "lozenge",
  Patch: "patch",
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
  Lozenge: "lozenge",
  Patch: "patch",
  Dose: "dose",
};

const baseUnitToForm: { [key: string]: string } = {
  Ml: "liquid",
  Teaspoon: "liquid",
  PressOfADosingPump: "dosing pump",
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
  Lozenge: "in lozenges",
  Patch: "in patches",
  Dose: "in doses",
};

export function baseUnitToUnitSelectionLabel(key: BaseUnit): string {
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

export function baseUnitForm(key: BaseUnit): string {
  return key in baseUnitToForm
    ? i18next.t(baseUnitToForm[key])
    : baseUnitShorFormPlural(key);
}

export function baseUnitFormDesignation(key: BaseUnit): string {
  return i18next.t(baseUnitToFormDesignation[key]);
}

export function assessmentTypeToDisplayForm(key: ValueType): string {
  const mapping = {
    Numeric: "Number",
    Boolean: "Yes/No",
    SingleSelect: "Single select",
    MultiSelect: "Multiple select",
    Text: "Text",
  };
  return mapping[key];
}
