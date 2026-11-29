import Octicons from "@react-native-vector-icons/octicons/static";
import { useTheme } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";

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
      {currentPage > 0 && <TouchableOpacity
        style={[
          styles.pressable,
          currentPage <= 0 && {
            opacity: 0,
          },
          { backgroundColor: theme.colors.primary },
        ]}
        disabled={currentPage <= 0}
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
      </TouchableOpacity>}
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {currentPage + 1 + t(" out of ") + pagesLength}
      </Text>
      {currentPage + 1 < pagesLength ? <TouchableOpacity
        style={[
          styles.pressable,
          { backgroundColor: theme.colors.primary },
        ]}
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
      </TouchableOpacity> : <View style={{width: 30}}></View>
}
    </View>
  );
}

export const PAGINATION_PRESSABLE_SIZE = 44;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: 60,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignSelf: "flex-end",
    alignItems: "center",
  },
  pressable: {
    alignContent: "center",
    alignItems: "center",
    justifyContent: "center",
    width: PAGINATION_PRESSABLE_SIZE,
    height: PAGINATION_PRESSABLE_SIZE,
    borderRadius: PAGINATION_PRESSABLE_SIZE,
    margin: 10,
  },
  label: {
    fontSize: 16,
  },
  icon: {
    fontSize: 20,
  },
});
