import { TouchableOpacity, View, Text, ScrollView } from "react-native";
import { BottomSheetModal } from "../../../components/BottomSheetModal";
import { bsStyles } from "../../../commonStyles";
import { useTranslation } from "react-i18next";
import { useNavigation, useTheme } from "@react-navigation/native";
import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { ActiveIngredient, BaseUnit } from "../../../models/MedicineSchedule";
import { baseUnitToDoseHeader } from "../../enumMappings";
import { formatRecordDatetime } from "./ScheduledDosageBottomSheet";

export class UnscheduledDosageInfo {
  constructor(
    public medicineId: number,
    public medicineName: string,
    public medicineBaseUnit: BaseUnit,
    public medicineActiveIngredients: ActiveIngredient[],
    public groupId: number | null,
    public amount: number,
    public dosageRecordId: number,
    public recordDatetime: Date | null,
  ) {}
}

export function UnscheduledDosageBottomSheet({
  dosage,
  onChangeValue,
  onDelete,
  onClose,
}: {
  dosage: UnscheduledDosageInfo;
  onChangeValue: () => void;
  onDelete: () => void;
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
    <BottomSheetModal title={t("One-time Dosage")} onClose={onClose}>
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

          <View style={bsStyles.rowModifyButtons}>
            <TouchableOpacity
              style={[
                bsStyles.buttonModify,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.primary,
                },
              ]}
              onPress={onChangeValue}
            >
              <MaterialDesignIcons
                name="pencil"
                style={bsStyles.buttonModifyIcon}
                color={theme.colors.textTertiary}
              />
              <Text
                style={[
                  bsStyles.buttonText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Change Value")}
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
              onPress={onDelete}
            >
              <MaterialDesignIcons
                name="delete-empty"
                style={bsStyles.buttonModifyIcon}
                color={theme.colors.error}
              />
              <Text
                style={[
                  bsStyles.buttonText,
                  { color: theme.colors.textSecondary },
                ]}
              >
                {t("Delete Record")}
              </Text>
            </TouchableOpacity>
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
          </View>
        </ScrollView>
      </View>
    </BottomSheetModal>
  );
}
