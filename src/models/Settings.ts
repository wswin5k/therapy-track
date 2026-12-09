import { ColorSchemeName } from "react-native";

export enum ThemeSelection {
  Auto = "Auto",
  Light = "Light",
  Dark = "Dark",
}

export function themeSelectionToColorSchemeName(
  value: ThemeSelection,
): ColorSchemeName {
  if (value === ThemeSelection.Light) {
    return "light";
  } else if (value === ThemeSelection.Dark) {
    return "dark";
  } else {
    return "unspecified";
  }
}

export class Settings {
  constructor(public theme: ThemeSelection) {}
}

export enum ColumnType {
  Medicine = 10,
  ActiveIngredient = 20,
  Assessment = 30,
}

// export function columnTypeToLabel(type: ColumnType) {
//   const mapping = {
//     Medicine: "Medicines",
//     ActiveIngredient: "Active Ingredients",
//     Assessment: "Assessment",
//   };
//   return mapping[type];
// }

export class ColumnConfig {
  constructor(
    public isShown: boolean,
    public width: number | null,
    public ordinal: number,
    public sourceCreatedAt: Date,
    public header: string,
  ) {}
}

export class HistoryTableSettings {
  constructor(
    public expandAllRows: boolean,
    public showDaysWithoutEntries: boolean,
    public rowsPerPage: number,
    public columnConfigs: Map<string, ColumnConfig>,
  ) {}
}
