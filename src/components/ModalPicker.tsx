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

interface ModalPickerProps<T> {
  values: T[];
  onValueChange: (value: T) => void;
  getLabel: (value: T) => string | null;
  getPressableLabel?: (value: T | null) => string | null;
  selectedValue: T | null;
  placeholder?: string;
  pressableStyle?: StyleProp<ViewStyle>;
  showTitle?: boolean;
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
  showTitle = false,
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

  const renderTitle = () => {
    return (
      <View
        style={[
          styles.listItem,
          {
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.card,
          },
        ]}
      >
        <Text style={[eStyles.pressableText, { color: theme.colors.text }]}>
          {placeholder}
        </Text>
        <TouchableOpacity
          onPress={handleModalClose}
          style={styles.titleCloseButton}
        >
          <Text
            style={[styles.titleCloseButtonText, { color: theme.colors.text }]}
          >
            ✕
          </Text>
        </TouchableOpacity>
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
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
            },
          ]}
          onStartShouldSetResponder={() => true}
        >
          {showTitle && renderTitle()}
          <ScrollView
            showsVerticalScrollIndicator={true}
            persistentScrollbar={true}
          >
            {values.map((value, index) => {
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
                          color: isSelected
                            ? theme.colors.text
                            : theme.colors.text,
                        },
                        isSelected && styles.selectedItemText,
                      ]}
                    >
                      {getLabelSafe(value)}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        style={[
                          styles.checkmark,
                          { color: theme.colors.primary },
                        ]}
                        name="checkmark-sharp"
                      ></Ionicons>
                    )}
                  </TouchableOpacity>
                  {index < values.length - 1 && (
                    <View
                      style={[
                        styles.separtorLine,
                        { backgroundColor: theme.colors.border },
                      ]}
                    ></View>
                  )}
                </View>
              );
            })}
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
  titleCloseButton: {
    padding: 4,
  },
  titleCloseButtonText: {
    fontSize: 24,
    fontWeight: "300",
  },
  listContent: {
    borderRadius: DEFAULT_BORDER_RADIUS,
    borderWidth: 2,
    maxHeight: "70%",
    maxWidth: "85%",
    width: 400,
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: PRESSABLE_HEIGHT,
    paddingHorizontal: 20,
  },
  selectedItemText: {
    fontWeight: "600",
  },
  checkmark: {
    fontSize: 24,
  },
  separtorLine: {
    height: 2,
  },
});
