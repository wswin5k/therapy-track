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
import { useTheme } from "@react-navigation/native";
import { formatRecordDatetime } from "./ScheduledDosageBottomSheet";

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
    public recordDatetime: Date | null,
  ) {}
}

export function ScheduledMeasurementBottomSheet({
  measurement,
  onClose,
}: {
  measurement: ScheduledMeasurementInfo;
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
          <View style={bsStyles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Assessment")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {measurement.assessmentName}
            </Text>
          </View>

          <View style={bsStyles.rowValueLabel}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Value")}
            </Text>
          </View>
          <View style={bsStyles.rowCentered}>
            <View
              style={[
                bsStyles.assessmentValueBox,
                {
                  backgroundColor: theme.colors.card,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
                {formatAssessmentValue(
                  measurement.value,
                  measurement.assessmentType,
                )}
              </Text>
            </View>
          </View>

          <View style={bsStyles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Recorded")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {formatRecordDatetime(
                measurement.recordDatetime,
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
