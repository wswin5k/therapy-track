import { Paths } from "expo-file-system";
import { Appearance } from "react-native";
import SystemNavigationBar, {
  ColorInput,
} from "react-native-system-navigation-bar";

export function mixColors(
  color1: string,
  color2: string,
  weight: number = 0.5,
): string {
  const hexToRgb = (hex: string) => {
    hex = hex.replace(/^#/, "");

    if (hex.length === 3) {
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    }

    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
      throw new Error(`Invalid hex color: ${hex}`);
    }

    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ];
  };

  const [r1, g1, b1] = hexToRgb(color1);
  const [r2, g2, b2] = hexToRgb(color2);

  const w = Math.max(0, Math.min(1, weight));

  const r = Math.round(r1 * w + r2 * (1 - w));
  const g = Math.round(g1 * w + g2 * (1 - w));
  const b = Math.round(b1 * w + b2 * (1 - w));

  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export function floatToHexColor(value: number): string {
  return ("00" + Math.round(value * 255).toString(16)).toUpperCase().slice(-2);
}

export function isEqualLowerCase(a: string | null, b: string | null): boolean {
  return a?.toLowerCase() === b?.toLowerCase();
}

export function getOrThrow<K, V>(map: Map<K, V>, key: K): V {
  const value = map.get(key);

  if (value === undefined) {
    throw new Error(`Key not found: ${String(key)}`);
  }

  return value;
}

export function* cycle<T>(iterable: Iterable<T>): Generator<T, never, unknown> {
  const items = [...iterable];
  while (items.length) {
    yield* items;
  }
  throw new Error("Unreachable code in cycle function.");
}

export function castToStringArray(value: any): string[] {
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return value;
  }
  return [];
}

export function capitalizeFirstLetter(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

export function getDisplayDirectoryName(uri: string): string | null {
  // internal app paths
  if (uri.includes(Paths.document.uri)) {
    const relativePath = uri
      .replace(Paths.document.uri, "")
      .replace(/^\/+/, "");
    return relativePath ? `App Documents/${relativePath}` : "App Documents";
  }

  if (uri.includes(Paths.cache.uri)) {
    const relativePath = uri.replace(Paths.cache.uri, "").replace(/^\/+/, "");
    return relativePath ? `App Cache/${relativePath}` : "App Cache";
  }

  // external URIs
  if (uri.startsWith("content://")) {
    try {
      const decoded = decodeURIComponent(uri);
      // Extracts path segments after the storage provider identifier (e.g., primary:Documents/MyFolder)
      const match = decoded.match(/tree\/[^:]+:(.+)/);
      if (match && match[1]) {
        return match[1]
          .replace(/%2F/g, "/")
          .replace(/\//g, "/")
          .replace(/\/$/, "");
      }
    } catch (e) {
      console.warn("Failed to parse content URI:", e);
    }
  }

  return null;
}

export function compareDate(a: Date, b: Date): number {
  return b.getTime() - a.getTime();
}

interface HasCreatedAt {
  createdAt: Date;
}

export function sortByCreatedAtDesc(list: HasCreatedAt[]) {
  list.sort((a, b) => compareDate(a.createdAt, b.createdAt));
}

interface HasName {
  name: string;
}

export function sortByName(list: HasName[]) {
  list.sort((a, b) => {
    const nameA = a.name.toUpperCase();
    const nameB = b.name.toUpperCase();
    if (nameA < nameB) {
      return -1;
    }
    if (nameA > nameB) {
      return 1;
    }
    return 0;
  });
}

interface HasLabel {
  label: string;
}

export function sortByLabel(list: HasLabel[]) {
  list.sort((a, b) => {
    const nameA = a.label.toUpperCase();
    const nameB = b.label.toUpperCase();
    if (nameA < nameB) {
      return -1;
    }
    if (nameA > nameB) {
      return 1;
    }
    return 0;
  });
}

export function applyNavigationBarTheme(
  color: ColorInput,
  colorScheme: Appearance.ColorSchemeName | null,
  translucent: boolean,
) {
  SystemNavigationBar.setBarColor(color, {
    style: colorScheme === "dark" ? "light" : "dark",
    bar: "navigation",
    translucent: translucent,
  });
}

export function transpose2DArray(array: string[][]) {
  const rowsLength = array.length;
  if (rowsLength === 0) {
    return array;
  }
  const colsLength = array[0].length;
  if (colsLength === 0) {
    return array;
  }
  const out = new Array(colsLength);
  for (let j = 0; j < colsLength; j++) {
    const col = new Array(rowsLength);
    for (let i = 0; i < rowsLength; i++) {
      col[i] = array[i][j];
    }
    out[j] = col;
  }
  return out;
}

export function isLessOrEqualDate(first: Date, second: Date): boolean {
  return first.getTime() <= second.getTime();
}
export function isLessDate(first: Date, second: Date): boolean {
  return first.getTime() < second.getTime();
}

export function gcd(a: number, b: number) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b !== 0) {
    [a, b] = [b, a % b];
  }

  return a;
}
