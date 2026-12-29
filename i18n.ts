import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// the translations
// (tip move them in a JSON file and import them,
// or even better, manage them separated from your code: https://react.i18next.com/guides/multiple-translation-files)
const resources = {
  en: {
    translation: {
      "Brand name": "Brand name",
      "Active ingredient": "Active ingredient",
      "Active ingredients": "Active ingredients",
      "Active ingredient_other": "Active ingredients",
      "Active ingredients per base unit": "Active ingredients per base unit",
      Frequency: "Frequency",
      "Once daily": "Once daily",
      "Twice daily": "Twice daily",
      "Three times daily": "Three times daily",
      Weekly: "Weekly",
      "Every two weeks": "Every two weeks",

      tablet_other: "tablets",
      capsule_other: "capsules",
      milliliter_other: "milliliters",
      "milliliter (ml)_other": "milliliters (ml)",
      "5ml dose_other": "5ml doses",
      drop_other: "drops",
      "injection pen_other": "injection pens",
      "press of a dosing pump_other": "presses of a dosing pump",
      pump_other: "pumps",
      vial_other: "vials",
      "pre-filled syringe_other": "pre-filled syringes",
      syringe_other: "syringes",
      gram_other: "grams",
      "gram (g)_other": "grams",
      gummy_other: "gummies",
      lozenge_other: "lozenges",
      patch_other: "patches",
      suppository_other: "suppositories",
      dose_other: "doses",

      pill_one: "pill",
      pill_other: "pills",

      day_one: "day",
      day_other: "days",
      week_one: "week",
      week_other: "weeks",

      number_ordinal_1: "First",
      number_ordinal_2: "Second",
      number_ordinal_3: "Third",
      number_ordinal_4: "Fourth",
      number_ordinal_5: "Fifth",
      number_ordinal_6: "Sixth",
      number_ordinal_7: "Seventh",
      number_ordinal_8: "Eighth",
      number_ordinal_9: "Ninth",
      number_ordinal_10: "Tenth",
      number_ordinal_11: "Eleventh",
      number_ordinal_12: "Twelfth",
      number_ordinal_13: "Thirteenth",
      number_ordinal_14: "Fourteenth",
      number_ordinal_15: "Fifteenth",
      number_ordinal_16: "Sixteenth",
      number_ordinal_17: "Seventeenth",
      number_ordinal_18: "Eighteenth",
      number_ordinal_19: "Nineteenth",
      number_ordinal_20: "Twentieth",
      number_ordinal_21: "Twenty-first",
      number_ordinal_22: "Twenty-second",
      number_ordinal_23: "Twenty-third",
      number_ordinal_24: "Twenty-fourth",
    },
  },
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: "en", // language to use, more information here: https://www.i18next.com/overview/configuration-options#languages-namespaces-resources
    // you can use the i18n.changeLanguage function to change the language manually: https://www.i18next.com/overview/api#changelanguage
    // if you're using a language detector, do not define the lng option

    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
