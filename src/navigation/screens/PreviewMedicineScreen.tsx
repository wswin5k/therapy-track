import { ScrollView, Text, View, StyleSheet } from "react-native";
import { DefaultMainContainer } from "../../components/DefaultMainContainer";
import { pStyles } from "../../commonStyles";
import { useTranslation } from "react-i18next";
import { useFocusEffect, useRoute, useTheme } from "@react-navigation/native";
import { MedicineWithIdParam } from "..";
import React from "react";
import { baseUnitForm, baseUnitToSingularShortForm } from "../enumMappings";

export function PreviewMedicineScreen() {
  const { t } = useTranslation();
  const route = useRoute();
  const theme = useTheme();
  // const navigation = useNavigation();

  const [medicine, setMedicine] = React.useState<MedicineWithIdParam | null>(
    null,
  );

  // const handleEdit = () => {
  //   if (medicine) {
  //     navigation.navigate("EditMedicineScreen", {
  //       medicine: medicine,
  //       mode: "save-and-go-back",
  //     });
  //   }
  // };

  useFocusEffect(
    React.useCallback(() => {
      const params = route.params as {
        medicine: MedicineWithIdParam;
      };
      const medicineInit = params.medicine;
      if (medicineInit) {
        setMedicine(medicineInit);
      }
    }, [route.params]),
  );

  return (
    <DefaultMainContainer>
      {medicine && (
        <ScrollView
          style={pStyles.mainScrollContainer}
          contentContainerStyle={pStyles.mainScrollContentContainer}
        >
          <View style={styles.rowContainer}>
            <Text style={[pStyles.labelText, { color: theme.colors.text }]}>
              {t("Name")}
            </Text>
            <Text style={[pStyles.valueText, { color: theme.colors.text }]}>
              {medicine.name}
            </Text>
          </View>
          <View style={styles.rowContainer}>
            <Text style={[pStyles.labelText, { color: theme.colors.text }]}>
              {t("Form")}
            </Text>
            <Text style={[pStyles.valueText, { color: theme.colors.text }]}>
              {baseUnitForm(medicine.baseUnit)}
            </Text>
          </View>
          <View style={styles.rowActiveIngredientLabel}>
            <Text style={[pStyles.labelText, { color: theme.colors.text }]}>
              {t("Active ingredient", { count: 2 }) +
                t(" per ") +
                baseUnitToSingularShortForm[medicine.baseUnit]}
            </Text>
          </View>
          <View style={styles.containerActiveIngredients}>
            {medicine.activeIngredients.entries().map(([index, ai]) => (
              <View style={styles.rowActiveIngredient} key={index}>
                <Text style={[pStyles.valueText, { color: theme.colors.text }]}>
                  {ai.name + "  "}
                </Text>
                <Text style={[pStyles.valueText, { color: theme.colors.text }]}>
                  {ai.amount}
                </Text>
                <Text style={[pStyles.valueText, { color: theme.colors.text }]}>
                  {ai.unit}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </DefaultMainContainer>
  );
}

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  containerActiveIngredients: {
    flexDirection: "column",
    width: "100%",
    justifyContent: "flex-end",
    alignSelf: "center",
  },
  rowActiveIngredientLabel: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 12,
  },
  rowActiveIngredient: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 12,
  },
});
