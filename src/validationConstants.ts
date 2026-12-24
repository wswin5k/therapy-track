export const VALID_NAME = /^[\p{L}0-9 \-\/.]+$/u;
export const VALID_INGREDIENT_NAME = /^[\p{L}0-9 \-\/.,]+$/u;
export const VALID_INGREDIENT_UNIT = /^[\p{L}]+$/u;

export const NAME_MAX_LENGTH = 50;
export const SELECT_VALUE_MAX_LENGTH = 20;
export const INGREDIENT_UNIT_MAX_LENGTH = 5;

export const MAX_EVERY_X_WEEKS = 1000;
export const MAX_EVERY_X_DAYS = 1000;
export const MAX_DOEASUREMENTS = 24;

export const MIN_DOSAGE_AMOUNT = 0.01;
export const MAX_DOSAGE_AMOUNT = 9_999;
export const NUMERIC_MAX = 1_000_000;
export const NUMERIC_MIN = -1_000_000;
export const TEXT_MAX_LENGTH = 200;
