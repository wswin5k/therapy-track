import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import { BottomSheetModal } from "../../../components/BottomSheetModal";
import { bsStyles } from "../../../commonStyles";
import { useTranslation } from "react-i18next";
import { useNavigation, useTheme } from "@react-navigation/native";
import { ActiveIngredient, BaseUnit } from "../../../models/MedicineSchedule";
import { baseUnitToDoseHeader } from "../../enumMappings";
import { uses24HourClock } from "react-native-localize";

export function formatRecordDatetime(
  datetime: Date | null,
  language: string | undefined,
) {
  if (datetime) {
    let time = new Intl.DateTimeFormat(language, {
      hour: "numeric",
      minute: "2-digit",
      hour12: !uses24HourClock(),
    }).format(datetime);

    if (time[0] === "0") {
      time = time.slice(1);
    }
    return (
      time +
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

export class ScheduledDosageInfo {
  constructor(
    public medicineId: number,
    public medicineName: string,
    public medicineBaseUnit: BaseUnit,
    public medicineActiveIngredients: ActiveIngredient[],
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
  const navigation = useNavigation();

  const handleGoToMedicine = () => {
    onClose();
    navigation.navigate("PreviewMedicineScreen", {
      medicine: {
        name: dosage.medicineName,
        baseUnit: dosage.medicineBaseUnit,
        activeIngredients: dosage.medicineActiveIngredients,
        dbId: dosage.medicineId,
      },
    });
  };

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
              onPress={handleGoToMedicine}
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
                {t("Go To Medicine")}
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
