import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import { BottomSheetModal } from "../../../components/BottomSheetModal";
import { bsStyles } from "../../../commonStyles";
import { useTranslation } from "react-i18next";
import { AssessmentValue } from "../../../models/Records";
import {
  formatAssessmentValue,
  ValueDomain,
  ValueType,
} from "../../../models/AssessmentSchedule";
import { uses24HourClock } from "react-native-localize";
import { useTheme } from "@react-navigation/native";
import Ionicons from "@react-native-vector-icons/ionicons/static";

function formatDatetime(datetime: Date | null, language: string | undefined) {
  if (datetime) {
    return (
      new Intl.DateTimeFormat(language, {
        hour: "numeric",
        minute: "2-digit",
        hour12: !uses24HourClock(),
      }).format(datetime) +
      " on " +
      new Intl.DateTimeFormat(language, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(datetime)
    );
  }
  return "...";
}

export class UnscheduledMeasurementInfo {
  constructor(
    public assessmentName: string,
    public assessmentType: ValueType,
    public value: AssessmentValue,
    public valueDomain: ValueDomain,
    public measurementRecordId: number,
    public recordedDatetime: Date | null,
  ) {}
}

export class ScheduledMeasurementInfo {
  constructor(
    public assessmentName: string,
    public value: AssessmentValue | null,
    public valueDomain: ValueDomain,
    public index: number,
    public assessmentScheduleId: number,
    public measurementRecordId: number | null,
    public groupId: number | null,
  ) {}
}

export function UnscheduledMeasurementBottomSheet({
  measurement,
  onClose,
}: {
  measurement: UnscheduledMeasurementInfo;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();

  return (
    <BottomSheetModal title={t("One-off Measurement")} onClose={onClose}>
      <View
        style={[
          bsStyles.mainContainer,
          {
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <ScrollView style={[bsStyles.contentContainer]}>
          <View style={bsStyles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Assessment")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {measurement.assessmentName}
            </Text>
          </View>

          <View style={bsStyles.rowModifyButtons}>
            <TouchableOpacity
              style={[
                bsStyles.buttonModify,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Ionicons
                name="ellipse"
                style={bsStyles.buttonModifyIcon}
                color={theme.colors.textTertiary}
              />
              <Text
                style={[
                  bsStyles.buttonText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Change value")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                bsStyles.buttonModify,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Ionicons
                name="close-circle"
                style={bsStyles.buttonModifyIcon}
                color={theme.colors.error}
              />
              <Text
                style={[
                  bsStyles.buttonText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Delete")}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={bsStyles.rowValueLabel}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Value")}
            </Text>
          </View>

          <View style={bsStyles.rowAssessmentValue}>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {formatAssessmentValue(
                measurement.value,
                measurement.assessmentType,
              )}
            </Text>
          </View>

          <View style={bsStyles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Recorded")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {formatDatetime(
                measurement.recordedDatetime,
                i18n.resolvedLanguage,
              )}
            </Text>
          </View>
          <View style={bsStyles.rowGoToButtons}>
            <TouchableOpacity
              style={[
                bsStyles.button,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text
                style={[
                  bsStyles.buttonText,
                  { color: theme.colors.textOnPrimary },
                ]}
              >
                {t("Go To Assessment")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </BottomSheetModal>
  );
}
