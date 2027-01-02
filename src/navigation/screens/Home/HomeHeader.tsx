import React from "react";
import { useTranslation } from "react-i18next";
import { getTodayDateOnly } from "../../../dateOnlyUtils";
import { View, Text, StyleSheet } from "react-native";
import { isEqualDate } from "../../utils";
import { useTheme } from "@react-navigation/native";
import { HeaderTitle } from "@react-navigation/elements";

export function HomeHeader({ date }: { date: Date }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();

  const formatDate = React.useCallback(
    (date: Date): string => {
      const now = new Date();
      const yearFormat =
        now.getFullYear() === date.getFullYear() ? undefined : "numeric";
      return new Intl.DateTimeFormat(i18n.language, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: yearFormat,
      }).format(date);
    },
    [i18n.language],
  );

  const formatDateFull = React.useCallback(
    (date: Date): string => {
      const now = new Date();
      const yearFormat =
        now.getFullYear() === date.getFullYear() ? undefined : "numeric";
      return new Intl.DateTimeFormat(i18n.language, {
        day: "numeric",
        month: "long",
        year: yearFormat,
      }).format(date);
    },
    [i18n.language],
  );
  const formatWeekday = React.useCallback(
    (date: Date): string => {
      return new Intl.DateTimeFormat(i18n.language, {
        weekday: "long",
      }).format(date);
    },
    [i18n.language],
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  let title = null;
  let subtitle = null;

  if (isEqualDate(date, getTodayDateOnly())) {
    title = t("Today");
    subtitle = formatDate(date);
  } else if (isEqualDate(date, yesterday)) {
    title = t("Yesterday");
    subtitle = formatDate(date);
  } else if (isEqualDate(date, tomorrow)) {
    title = t("Tomorrow");
    subtitle = formatDate(date);
  } else {
    title = formatDateFull(date);
    subtitle = formatWeekday(date);
  }
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      <HeaderTitle>{title}</HeaderTitle>
      {subtitle && (
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flexShrink: 1,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "400",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 4,
  },
});
