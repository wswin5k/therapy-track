import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useTranslation } from "react-i18next";
import { useSQLiteContext } from "expo-sqlite";
import {
  useFocusEffect,
  useNavigation,
  useTheme,
} from "@react-navigation/native";
import {
  dbDeleteGauge,
  dbGetGauges,
  dbGetGaugesRecords,
} from "../../models/dbAccess";
import { DefaultMainContainer } from "../../components/DefaultMainContainer";
import { ConfirmationDialog } from "../../components/ConfirmationDialog";
import { lStyles } from "../../commonStyles";
import {
  Gauge,
  Metric,
  OperationBoolean,
  OperationNumber,
} from "../../models/Gauge";
import { computeAllGaugesRecords } from "../../models/dbGaugeService";
import { sortByCreatedAtDesc } from "../utils";
import { dbMetricsGetAll } from "../../models/dbRecordsService";
import { InformationDialog } from "../../components/InformationDialog";
import Octicons from "@react-native-vector-icons/octicons/static";
import { stripActiveIngredientSuffix } from "../../models/MedicineSchedule";
import { getOperationLabel } from "./EditGaugeScreen";

function formatGaugeUnit(gauge: Gauge): string {
  if (
    [
      OperationBoolean.PercentFalse,
      OperationBoolean.PercentTrue,
      OperationNumber.PercentNotZero,
    ].includes(gauge.operation)
  ) {
    return "%";
  } else {
    return gauge.sourceColumn.unit ?? "";
  }
}

function GaugeListItem({
  gauge,
  value,
  loadData,
  optionsOpened,
  handleOptionsToggle,
  onPress,
  atLeastOneOptionsOpened,
}: {
  gauge: Gauge;
  value: number | null;
  loadData: () => Promise<void>;
  optionsOpened: boolean;
  handleOptionsToggle: () => void;
  onPress: () => void;
  atLeastOneOptionsOpened: boolean;
}) {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const navigation = useNavigation();
  const theme = useTheme();
  const [deleteDialogVisible, setDeleteDialogVisible] = React.useState(false);

  const handleDelete = () => {
    setDeleteDialogVisible(true);
  };

  const confirmDelete = async () => {
    await dbDeleteGauge(db, gauge.dbId);
    setDeleteDialogVisible(false);
    await loadData();
  };

  const cancelDelete = () => {
    setDeleteDialogVisible(false);
    handleOptionsToggle();
  };

  const handleEdit = () => {
    navigation.navigate("EditGaugeScreen", {
      gauge: {
        dbId: gauge.dbId,
        sourceColumn: gauge.sourceColumn,
        operation: gauge.operation,
        emptyTreatment: gauge.emptyTreatment,
        lengthInDays: gauge.lengthInDays,
        precision: gauge.precision,
      },
    });
  };

  const formatValue = () => {
    if (value === null) {
      return "N/A";
    }
    return value.toFixed(gauge.precision);
  };

  const renderOptions = () => (
    <TouchableOpacity
      style={lStyles.optionsContainer}
      onLongPress={handleOptionsToggle}
    >
      <TouchableOpacity
        style={[
          lStyles.optionsButton,
          { backgroundColor: theme.colors.primary },
        ]}
        onPress={handleEdit}
      >
        <Text
          style={[
            lStyles.optionsButtonText,
            { color: theme.colors.textOnPrimary },
          ]}
        >
          {t("Edit")}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          lStyles.optionsButton,
          { backgroundColor: theme.colors.primary },
        ]}
        onPress={handleDelete}
      >
        <Text
          style={[
            lStyles.optionsButtonText,
            { color: theme.colors.textOnPrimary },
          ]}
        >
          {t("Delete")}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const unit = formatGaugeUnit(gauge);

  return (
    <View style={{}}>
      <ConfirmationDialog
        visible={deleteDialogVisible}
        title={t("Confirm delete")}
        message={
          t("Do you want to remove ") + gauge.sourceColumn.label + " gauge?"
        }
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />

      {optionsOpened && renderOptions()}

      <TouchableOpacity
        onPress={onPress}
        onLongPress={handleOptionsToggle}
        disabled={atLeastOneOptionsOpened}
        style={[
          lStyles.itemContainer,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
          },
          optionsOpened && lStyles.optionsOpened,
        ]}
      >
        <View style={styles.itemContent}>
          <View style={styles.itemLabel}>
            <Text style={[lStyles.itemTitle, { color: theme.colors.text }]}>
              {stripActiveIngredientSuffix(gauge.sourceColumn.label)}
            </Text>
            <Text
              style={[
                lStyles.itemTextLarge,
                { color: theme.colors.textSecondary },
              ]}
            >
              {gauge.lengthInDays + " " + t("days")}
            </Text>
            <Text
              style={[
                lStyles.itemTextLarge,
                { color: theme.colors.textSecondary },
              ]}
            >
              {getOperationLabel(gauge.operation)}
            </Text>
          </View>
          {unit.length < 4 ? (
            <View style={[styles.itemValue, ,]}>
              <Text
                numberOfLines={1}
                style={[styles.itemValueText, { color: theme.colors.text }]}
              >
                {formatValue()}
              </Text>
              <Text style={[styles.itemUnitText, { color: theme.colors.text }]}>
                {unit}
              </Text>
            </View>
          ) : (
            <View style={[styles.itemValueTwoRow]}>
              <Text
                numberOfLines={1}
                style={[
                  styles.itemValueTextTwoRow,
                  { color: theme.colors.text },
                ]}
              >
                {formatValue()}
              </Text>
              <Text
                style={[
                  styles.itemUnitTextTwoRow,
                  { color: theme.colors.text },
                ]}
              >
                {unit}
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </View>
  );
}

export function GaugesListScreen() {
  const { t } = useTranslation();
  const db = useSQLiteContext();
  const theme = useTheme();
  const navigation = useNavigation();

  const [gauges, setGauges] = React.useState<Gauge[]>([]);
  const [lastGaugesValues, setLastGaugesValues] = React.useState<
    Map<number, number | null>
  >(new Map());

  const [optionsOpened, setOptionsOpened] = React.useState<boolean[]>([]);
  const atLeastOneOptionsOpened = React.useMemo(
    () => optionsOpened.some((v) => v),
    [optionsOpened],
  );

  const [infoDialogOpen, setInfoDialogOpen] = React.useState<boolean>(false);

  const metrics = React.useRef<Map<string, Metric[]> | null>(null);

  const loadData = React.useCallback(async () => {
    await computeAllGaugesRecords(db);

    const newMetrics = dbMetricsGetAll(db);
    metrics.current = await newMetrics;

    const newGauges = await dbGetGauges(db);
    sortByCreatedAtDesc(newGauges);

    setGauges(newGauges);

    const gaugesRecords = await dbGetGaugesRecords(db);
    gaugesRecords.sort((a, b) => b.date.getTime() - a.date.getTime());
    // todo only select last
    const newLastGaugesValues = new Map();

    gaugesRecords.forEach((gr) => {
      if (!newLastGaugesValues.has(gr.gaugeId)) {
        newLastGaugesValues.set(gr.gaugeId, gr.value);
      }
    });

    setLastGaugesValues(newLastGaugesValues);

    setOptionsOpened(Array.from({ length: newGauges.length }, () => false));
  }, [db]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData]),
  );

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setInfoDialogOpen(true)}
          style={styles.infoToggleButton}
        >
          <Octicons
            name="info"
            style={styles.infoToggleIcon}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, theme.colors]);

  const handleAddGauge = () => {
    navigation.navigate("EditGaugeScreen", {
      metrics: metrics.current ?? undefined,
    });
  };

  const renderEmptyState = () => (
    <View style={lStyles.emptyContainer}>
      <Text style={[lStyles.emptyText, { color: theme.colors.textSecondary }]}>
        {t("No gauges added yet")}
      </Text>
    </View>
  );

  const createHandleOptionsToggle = (idx: number) => {
    return () => {
      const newValue = !optionsOpened[idx];
      const newOptionsOpened = Array.from(
        { length: optionsOpened.length },
        (_, it) => (it === idx ? newValue : false),
      );
      setOptionsOpened(newOptionsOpened);
    };
  };

  const handleOptionsOff = () => {
    const newOptionsOpened = Array.from(
      { length: optionsOpened.length },
      () => false,
    );
    setOptionsOpened(newOptionsOpened);
  };

  return (
    <DefaultMainContainer>
      <InformationDialog
        visible={infoDialogOpen}
        title={t("What is a Gauge?")}
        message={t(
          `Gauges allow you to apply a selected aggregation to numeric or boolean records over a specified period.
The displayed value doesn't include records from the current day.

For example:
• Percentage of days on which you exercised.
• Average daily intake of a pain medication over the last week.
`,
        )}
        closeText={t("Close")}
        onClose={() => setInfoDialogOpen(false)}
        style={styles.infoMessageContainer}
      />

      <TouchableOpacity
        style={lStyles.overlay}
        activeOpacity={1}
        onPress={handleOptionsOff}
      >
        <ScrollView
          style={lStyles.mainScrollContainer}
          contentContainerStyle={lStyles.mainScrollContentContainer}
        >
          {gauges.length === 0
            ? renderEmptyState()
            : gauges.map((g, idx) => {
                return (
                  <GaugeListItem
                    key={idx}
                    gauge={g}
                    value={lastGaugesValues.get(g.dbId) ?? null}
                    optionsOpened={optionsOpened[idx]}
                    loadData={loadData}
                    onPress={handleOptionsOff}
                    handleOptionsToggle={createHandleOptionsToggle(idx)}
                    atLeastOneOptionsOpened={atLeastOneOptionsOpened}
                  />
                );
              })}
          <TouchableOpacity
            onPress={handleAddGauge}
            style={[lStyles.addButton, { borderColor: theme.colors.primary }]}
            disabled={atLeastOneOptionsOpened}
          >
            <Text
              style={[lStyles.addButtonText, { color: theme.colors.primary }]}
            >
              {t("+ Add Gauge")}
            </Text>
          </TouchableOpacity>
          <View style={lStyles.bottomMarginContainer}></View>
        </ScrollView>
      </TouchableOpacity>
    </DefaultMainContainer>
  );
}

const styles = StyleSheet.create({
  infoToggleButton: {
    height: "100%",
    width: 70,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 100,
  },
  infoToggleIcon: {
    fontSize: 22,
  },
  infoMessageContainer: {
    marginHorizontal: 18,
  },
  itemContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemLabel: {
    flex: 1,
    flexShrink: 1,
    flexDirection: "column",
  },
  itemValue: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "baseline",
    flex: 1,
    flexShrink: 1,
    width: "50%",
  },
  itemValueTwoRow: {
    flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    flex: 1,
    flexShrink: 1,
    width: "50%",
  },
  itemValueText: {
    fontSize: 36,
    paddingHorizontal: 2,
  },

  itemValueTextTwoRow: {
    fontSize: 36,
  },
  itemUnitText: {
    fontSize: 20,
  },
  itemUnitTextTwoRow: {
    fontSize: 16,
  },
});
