import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  ViewStyle,
  StyleProp,
  ToastAndroid,
  Platform,
} from "react-native";
import { useTheme } from "@react-navigation/native";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import { DISABLED_OPACITY, ERROR_BORDER_WIDTH } from "../commonStyles";
import {
  PRESSABLE_HEIGHT,
  PRESSABLE_PADDING_HORIZONTAL,
  DEFAULT_BORDER_RADIUS,
  eStyles,
} from "../commonStyles";
import { PortalModal } from "./PortalModal";
import { mixColors } from "../navigation/utils";

interface ModalPickerProps<T> {
  values: T[] | Map<string, T[]>;
  onValueChange: (value: T) => void;
  getLabel: (value: T) => string | null;
  getPressableLabel?: (value: T | null) => string | null;
  selectedValue: T | null;
  placeholder?: string;
  pressableStyle?: StyleProp<ViewStyle>;
  error?: boolean;
  disabled?: boolean;
  disabledMessage?: string;
}

export function ModalPicker<T>({
  values,
  onValueChange,
  getLabel,
  getPressableLabel = undefined,
  selectedValue = null,
  placeholder = "Select an option",
  pressableStyle,
  error = false,
  disabled = false,
  disabledMessage = undefined,
}: ModalPickerProps<T>) {
  const theme = useTheme();

  const [modalVisible, setModalVisible] = React.useState(false);
  const [numberOfPresses, setNumberOfPresses] = React.useState(0);

  const handleSelect = (value: T) => {
    if (disabled) {
      return;
    }
    onValueChange(value);
    setModalVisible(false);
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  const handlePress = () => {
    if (disabled) {
      if (disabledMessage && Platform.OS === "android") {
        setNumberOfPresses((prev) => prev + 1);
        if (numberOfPresses > 2) {
          ToastAndroid.show(disabledMessage, ToastAndroid.SHORT);
        }
      }
    } else {
      setModalVisible(true);
    }
  };

  const getLabelSafe = (value: T | null): string => {
    return value ? (getLabel(value) ?? placeholder) : placeholder;
  };

  const getPressableLabelSafe = (value: T | null): string => {
    if (getPressableLabel) {
      return getPressableLabel(value) ?? placeholder;
    } else if (value) {
      return getLabel(value) ?? placeholder;
    } else {
      return placeholder;
    }
  };

  const pressableLabel = getPressableLabelSafe(selectedValue);

  const renderHeader = (header: string, key: number) => {
    return (
      <View
        key={key}
        style={[
          styles.sublistHeader,
          {
            borderBottomColor: theme.colors.border,
            backgroundColor: mixColors(
              theme.colors.surface,
              theme.colors.primary,
              0.4,
            ),
          },
        ]}
      >
        <Text
          style={[
            styles.sublistHeaderText,
            { color: theme.colors.textOnPrimary },
          ]}
        >
          {header}
        </Text>
      </View>
    );
  };

  const renderItem = (value: T, index: number, isLast: boolean) => {
    const isSelected = value === selectedValue;
    return (
      <View key={index}>
        <TouchableOpacity
          onPress={() => handleSelect(value)}
          style={[
            styles.listItem,
            {
              borderBottomColor: theme.colors.border,
            },
            isSelected && {
              backgroundColor: theme.colors.primary + "20",
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[
              eStyles.pressableText,
              {
                color: isSelected ? theme.colors.text : theme.colors.text,
              },
              isSelected && styles.selectedItemText,
            ]}
          >
            {getLabelSafe(value)}
          </Text>
          {isSelected && (
            <Ionicons
              style={[styles.checkmark, { color: theme.colors.primary }]}
              name="checkmark-sharp"
            ></Ionicons>
          )}
        </TouchableOpacity>
        {!isLast && (
          <View
            style={[
              styles.separtorLine,
              { backgroundColor: theme.colors.border },
            ]}
          ></View>
        )}
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        style={[
          styles.defaultPressableStyle,
          {
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
          },
          pressableStyle,
          disabled && {
            opacity: DISABLED_OPACITY,
          },
          error && {
            borderColor: theme.colors.error,
            borderWidth: ERROR_BORDER_WIDTH,
          },
        ]}
      >
        <Text
          style={[
            styles.pressableText,
            { color: theme.colors.text },
            (pressableLabel === placeholder || disabled) && {
              color: theme.colors.textTertiary,
            },
          ]}
          numberOfLines={1}
        >
          {pressableLabel}
        </Text>
        <Text
          style={[
            styles.chevron,
            disabled
              ? { color: theme.colors.textTertiary }
              : { color: theme.colors.text },
          ]}
        >
          ▼
        </Text>
      </TouchableOpacity>

      <PortalModal visible={modalVisible} onCancel={handleModalClose}>
        <View
          style={[
            styles.listContent,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
          onStartShouldSetResponder={() => true}
        >
          <ScrollView
            showsVerticalScrollIndicator={true}
            persistentScrollbar={true}
          >
            {Array.isArray(values)
              ? values.map((value, index) =>
                  renderItem(value, index, index === values.length - 1),
                )
              : [...values].map(([header, sublist], sublistIdx) => [
                  renderHeader(header, sublistIdx),
                  ...sublist.map((value, index) =>
                    renderItem(
                      value,
                      sublistIdx * 10000 + index + 1,
                      index === sublist.length - 1,
                    ),
                  ),
                ])}
          </ScrollView>
        </View>
      </PortalModal>
    </>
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
  pressableText: {
    ...eStyles.pressableText,
    flex: 1,
  },
  chevron: {
    fontSize: 12,
    marginLeft: 8,
  },
  listContent: {
    borderRadius: DEFAULT_BORDER_RADIUS,
    borderWidth: 2,
    maxHeight: "70%",
    maxWidth: "85%",
    width: 400,
    overflow: "hidden",
  },
  sublistHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    height: PRESSABLE_HEIGHT,
    paddingHorizontal: 20,
  },
  sublistHeaderText: {
    fontSize: 18,
    fontWeight: "500",
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: PRESSABLE_HEIGHT,
    paddingHorizontal: 20,
  },
  selectedItemText: {
    fontWeight: "500",
  },
  checkmark: {
    fontSize: 24,
  },
  separtorLine: {
    height: 2,
  },
});
