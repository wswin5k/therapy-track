import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { BottomSheetModal } from "../../../components/BottomSheetModal";
import {
  bsStyles,
  DEFAULT_BORDER_RADIUS,
  PRESSABLE_HEIGHT,
  PRESSABLE_PADDING_HORIZONTAL,
} from "../../../commonStyles";
import { useTranslation } from "react-i18next";
import { AssessmentValue } from "../../../models/Records";
import {
  formatAssessmentValue,
  ValueDomain,
  ValueType,
} from "../../../models/AssessmentSchedule";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import { uses24HourClock } from "react-native-localize";
import { useTheme } from "@react-navigation/native";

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

export class ScheduledMeasurementInfo {
  constructor(
    public assessmentName: string,
    public assessmentType: ValueType,
    public value: AssessmentValue | null,
    public valueDomain: ValueDomain,
    public index: number,
    public assessmentScheduleId: number,
    public measurementRecordId: number | null,
    public groupId: number | null,
    public recordedDatetime: Date | null,
  ) {}
}

export function ScheduledMeasurementBottomSheet({
  measurement,
  onValueChange,
  onValueClear,
  onClose,
}: {
  measurement: ScheduledMeasurementInfo;
  onValueChange: () => void;
  onValueClear: () => void;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();

  return (
    <BottomSheetModal title={t("Scheduled Measurement")} onClose={onClose}>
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
          <View style={styles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Assessment")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {measurement.assessmentName}
            </Text>
          </View>

          <View style={bsStyles.rowModifyButtons}>
            <TouchableOpacity
              onPress={onValueChange}
              style={[
                bsStyles.buttonModify,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                style={bsStyles.buttonModifyIcon}
                color={theme.colors.success}
              />
              <Text
                style={[
                  bsStyles.buttonText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Change")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onValueClear}
              style={[
                bsStyles.buttonModify,
                {
                  backgroundColor: theme.colors.card,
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
                {t("Clear")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                bsStyles.buttonModify,
                {
                  backgroundColor: theme.colors.card,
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
                {t("Skip")}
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

          <View style={styles.row}>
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
          <View style={styles.rowGoToButtons}>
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
                {t("Go To Schedule")}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  defaultPressableStyle: {
    height: PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  rowGoToButtons: {
    flexDirection: "row",
    marginTop: "auto",
    justifyContent: "space-between",
    width: "100%",
  },
});
