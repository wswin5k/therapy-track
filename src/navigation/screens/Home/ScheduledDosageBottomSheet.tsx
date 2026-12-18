import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import { BottomSheetModal } from "../../../components/BottomSheetModal";
import { bsStyles } from "../../../commonStyles";
import { useTranslation } from "react-i18next";
import { useTheme } from "@react-navigation/native";
import { BaseUnit } from "../../../models/MedicineSchedule";
import { baseUnitToDoseHeader } from "../../enumMappings";
import { formatRecordDatetime } from "./ScheduledMeasurementBottomSheet";

export class ScheduledDosageInfo {
  constructor(
    public medicineName: string,
    public medicineBaseUnit: BaseUnit,
    public amount: number,
    public index: number,
    public scheduleId: number,
    public dosageRecordId: number | null = null,
    public groupId: number | null,
    public recordDatetime: Date | null = null,
  ) {}
}

export function ScheduledDosageBottomSheet({
  dosage,
  onClose,
}: {
  dosage: ScheduledDosageInfo;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  console.log("here");

  return (
    <BottomSheetModal title={t("Scheduled Dosage")} onClose={onClose}>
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
              {t("Medicine")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {dosage.medicineName}
            </Text>
          </View>

          <View style={bsStyles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {baseUnitToDoseHeader(dosage.medicineBaseUnit)}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {dosage.amount}
            </Text>
          </View>

          <View style={bsStyles.row}>
            <Text style={[bsStyles.labelText, { color: theme.colors.text }]}>
              {t("Recorded")}
            </Text>
            <Text style={[bsStyles.valueText, { color: theme.colors.text }]}>
              {formatRecordDatetime(
                dosage.recordDatetime,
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
