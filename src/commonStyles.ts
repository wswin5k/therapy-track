import { StyleSheet } from "react-native";

export const ERROR_BORDER_WIDTH: number = 1.5;
export const DISABLED_OPACITY: number = 0.4;
export const DEFAULT_BORDER_RADIUS: number = 12;
export const PRESSABLE_PADDING_HORIZONTAL: number = 12;
export const PRESSABLE_HEIGHT: number = 54;
export const SECONDARY_PRESSABLE_HEIGHT: number = 50;
export const TERTIARY_PRESSABLE_HEIGHT: number = 46;
export const DEFAULT_PRESSABLE_WIDTH: number = 150;

export const SHADOW_STYLE = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 3,
  elevation: 4,
};

//styles for edit screens
export const eStyles = StyleSheet.create({
  mainScrollContainer: {
    flex: 1,
  },
  mainScrollContentContainer: {
    paddingTop: 30,
    padding: 22,
  },
  labelText: {
    fontSize: 17,
    fontWeight: "500",
    flexShrink: 1,
  },
  pressableText: {
    flexShrink: 1,
    fontSize: 18,
    fontWeight: "400",
  },
  fullWidthTextInputPressable: {
    height: PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    fontSize: 18,
    width: "100%",
  },
  pressable: {
    height: PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  datePressable: {
    height: PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  timePressable: {
    height: PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  fullWidthPickerPressable: {
    height: PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    justifyContent: "space-between",
    width: "100%",
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
  },
  nextButton: {
    paddingVertical: 15,
    borderRadius: DEFAULT_BORDER_RADIUS,
    alignItems: "center",
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: "600",
  },
  switchPressable: {
    transform: [{ scaleX: 1.4 }, { scaleY: 1.4 }],
    height: PRESSABLE_HEIGHT,
  },
  radioButton: {
    fontSize: 26,
    justifyContent: "center",
    alignItems: "center",
  },
});

// styles for select screens
const SELECT_PRESSABLE_HEIGHT: number = PRESSABLE_HEIGHT;

export const sStyles = StyleSheet.create({
  selectMainContainer: {
    flex: 1,
    justifyContent: "center",
  },
  labelText: {
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
    margin: 15,
  },
  button: {
    height: SELECT_PRESSABLE_HEIGHT,
    maxWidth: "80%",
    width: 300,
    paddingVertical: 15,
    borderRadius: DEFAULT_BORDER_RADIUS,
    alignItems: "center",
    alignSelf: "center",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "500",
  },
  picker: {
    height: SELECT_PRESSABLE_HEIGHT,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    justifyContent: "center",
    maxWidth: "80%",
    width: 300,
    alignSelf: "center",
  },
});

//styles for list screens
export const lStyles = StyleSheet.create({
  mainScrollContainer: {
    flex: 1,
  },
  mainScrollContentContainer: {
    padding: 22,
  },
  bottomMarginContainer: {
    height: 40,
    width: "100%",
  },
  itemContainer: {
    flexDirection: "row",
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  itemTextLarge: {
    fontSize: 18,
    marginBottom: 6,
  },
  itemText: {
    fontSize: 16,
    marginBottom: 4,
  },
  overlay: {
    flex: 1,
    height: "100%",
    width: "100%",
  },
  optionsContainer: {
    ...StyleSheet.absoluteFill,
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    zIndex: 1,
  },
  optionsButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 40,
    height: TERTIARY_PRESSABLE_HEIGHT,
    minWidth: 90,
    maxWidth: "50%",
    justifyContent: "center",
  },
  optionsButtonText: {
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
    textAlignVertical: "center",
  },
  optionsOpened: {
    filter: "blur(4px)",
  },
  addButton: {
    padding: 12,
    borderWidth: 1,
    borderRadius: DEFAULT_BORDER_RADIUS,
    borderStyle: "dashed",
    alignItems: "center",
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    padding: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 10,
  },
  separatorText: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "left",
  },
  seperatorContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingTop: 4,
    paddingBottom: 20,
  },
  separtorLine: {
    height: 1,
    marginHorizontal: 10,
    flex: 1,
    alignSelf: "center",
    opacity: 0.5,
  },
});

// bottom sheet styles

const BOTTOM_SHEET_BORDER_RADIUS = 20;

export const bsStyles = StyleSheet.create({
  modalContainer: {
    position: "absolute",
    minHeight: "40%",
    maxHeight: "80%",
    borderLeftWidth: 2,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderTopLeftRadius: BOTTOM_SHEET_BORDER_RADIUS,
    borderTopRightRadius: BOTTOM_SHEET_BORDER_RADIUS,
    overflow: "hidden",
  },
  mainContainer: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: "column",
    alignItems: "center",
    height: PRESSABLE_HEIGHT,
    paddingHorizontal: 22,
  },
  titleText: {
    fontSize: 17,
    fontWeight: 400,
  },
  titleBar: {
    height: 4,
    width: 50,
    margin: 6,
  },
  contentContainer: {
    flex: 1,
    padding: 22,
    height: "100%",
    flexDirection: "column",
  },
  labelText: {
    fontSize: 17,
    fontWeight: 500,
  },
  valueText: {
    fontSize: 17,
    fontWeight: 400,
  },
  rowModifyButtons: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 20,
    gap: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  rowValueLabel: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 0,
  },
  rowGoToButtons: {
    flexDirection: "row",
    marginTop: "auto",
    justifyContent: "space-between",
    width: "100%",
  },
  buttonModify: {
    height: TERTIARY_PRESSABLE_HEIGHT,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.5,
  },
  buttonModifyIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  button: {
    height: SECONDARY_PRESSABLE_HEIGHT,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 500,
  },
  rowCentered: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  assessmentValueBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderRadius: DEFAULT_BORDER_RADIUS,
    minHeight: SECONDARY_PRESSABLE_HEIGHT,
    minWidth: SECONDARY_PRESSABLE_HEIGHT,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
});

export const pStyles = StyleSheet.create({
  mainScrollContainer: {
    flex: 1,
  },
  mainScrollContentContainer: {
    paddingTop: 30,
    padding: 26,
  },
  labelText: {
    fontSize: 17,
    fontWeight: 500,
  },
  valueText: {
    fontSize: 17,
    fontWeight: 400,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: 500,
  },
  buttonModify: {
    height: TERTIARY_PRESSABLE_HEIGHT,
    width: 100,
    borderRadius: DEFAULT_BORDER_RADIUS,
    paddingHorizontal: PRESSABLE_PADDING_HORIZONTAL,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.5,
  },

  buttonModifyIcon: {
    fontSize: 20,
    marginRight: 6,
  },
});
