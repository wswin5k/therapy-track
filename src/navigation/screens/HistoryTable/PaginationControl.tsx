import Octicons from "@react-native-vector-icons/octicons/static";
import { useTheme } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { TERTIARY_PRESSABLE_HEIGHT } from "../../../commonStyles";

export const PAGINATION_ROWS_PER_PAGE = 30;

export default function PaginationControl({
  currentPage,
  pagesLength,
  handlePageChange,
}: {
  currentPage: number;
  pagesLength: number;
  handlePageChange: (nextPage: number) => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {currentPage > 0 && (
        <TouchableOpacity
          style={[styles.pressable, { backgroundColor: theme.colors.primary }]}
          onPress={() => handlePageChange(currentPage - 1)}
        >
          <Octicons
            name="chevron-left"
            style={[
              styles.icon,
              {
                color:
                  currentPage <= 0
                    ? theme.colors.textTertiary
                    : theme.colors.textOnPrimary,
              },
            ]}
          />
        </TouchableOpacity>
      )}
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {currentPage + 1 + t(" out of ") + pagesLength}
      </Text>
      {currentPage + 1 < pagesLength && (
        <TouchableOpacity
          style={[styles.pressable, { backgroundColor: theme.colors.primary }]}
          onPress={() => handlePageChange(currentPage + 1)}
        >
          <Octicons
            name="chevron-right"
            style={[
              styles.icon,
              {
                color:
                  currentPage + 1 >= pagesLength
                    ? theme.colors.textTertiary
                    : theme.colors.textOnPrimary,
              },
            ]}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

export const PAGINATION_CONTROL_HEIGHT = TERTIARY_PRESSABLE_HEIGHT + 20;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: PAGINATION_CONTROL_HEIGHT,
    flexDirection: "row",
    alignSelf: "flex-end",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  pressable: {
    alignItems: "center",
    justifyContent: "center",
    width: TERTIARY_PRESSABLE_HEIGHT,
    height: TERTIARY_PRESSABLE_HEIGHT,
    borderRadius: TERTIARY_PRESSABLE_HEIGHT,
  },
  label: {
    fontSize: 16,
    marginHorizontal: 10,
  },
  icon: {
    fontSize: 20,
  },
});
