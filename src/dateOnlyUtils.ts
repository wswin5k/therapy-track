/* The functions assume that date is represented as a Date object
 * with all time fields set to 0. To get the actual day functions utilizing
 * local time zone should be used. */

export function normalizeToDateOnly(date: Date): Date {
  date.setHours(0, 0, 0, 0);
  return date;
}

export function getTodayDateOnly(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export function getYesterdayDateOnly(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  return yesterday;
}

export function getShiftedDateOnly(date: Date, days: number): Date {
  const newDate = new Date(date);
  newDate.setDate(date.getDate() + days);
  return newDate;
}

export function dayDifference(firstTime: Date, secondDate: Date): number {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round(
    Math.abs((firstTime.getTime() - secondDate.getTime()) / oneDay),
  );
}

export function isEqualDateOnly(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate() &&
    first.getTimezoneOffset() === second.getTimezoneOffset()
  );
}

export function isLessOrEqualDateOnly(first: Date, second: Date): boolean {
  return first.getTime() <= second.getTime();
}

export function isLessDateOnly(first: Date, second: Date): boolean {
  return first.getTime() < second.getTime();
}

export function toDisplayConcise(date: Date, language: string | undefined) {
  const now = new Date();
  const yearFormat =
    now.getFullYear() === date.getFullYear() ? undefined : "numeric";
  return new Intl.DateTimeFormat(language, {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: yearFormat,
  }).format(date);
}

export function serializeDateOnly(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function deserializeDateOnly(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function serializeDateOnlyNullable(value: Date | null): string | null {
  return value === null ? null : serializeDateOnly(value);
}

export function deserializeDateOnlyNullable(value: string | null): Date | null {
  if (value !== null) {
    return deserializeDateOnly(value);
  } else {
    return null;
  }
}

export function getWeekday(date: Date): number {
  // Mon = 0 ... Sun = 6
  return (date.getDay() + 6) % 7;
}
