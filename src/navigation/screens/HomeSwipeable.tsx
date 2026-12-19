import React from "react";
import { Home } from "./Home";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  useTheme,
} from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import RNDateTimePicker, {
  DateTimePickerChangeEvent,
} from "@react-native-community/datetimepicker";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  TouchableOpacity,
  useWindowDimensions,
  View,
  VirtualizedList,
} from "react-native";
import {
  dayDifference,
  deserializeDateOnly,
  serializeDateOnly,
} from "../../dateOnlyUtils";
import { isEqualDate } from "../utils";
import { getTodayDateOnly } from "../../dateOnlyUtils";
import { FloatingActionButton } from "../../components/FloatingActionButton";
import { DefaultMainContainer } from "../../components/DefaultMainContainer";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Lucide from "@react-native-vector-icons/lucide/static";
import { NOTIFICATION_FLICKER_TIMEOUT } from "../../components/FlickerView";

const INIITIAL_INDEX = 10_000;
const TOTAL_ITEMS = 20_000;

export function HomeSwipeable() {
  const navigation = useNavigation();
  const theme = useTheme();
  const route = useRoute();
  const { i18n } = useTranslation();

  const listRef = React.useRef<InstanceType<typeof VirtualizedList>>(null);
  const [currentIndex, setCurrentIndex] = React.useState(INIITIAL_INDEX);
  const [groupIdFromNotification, setGroupIdFromNotification] = React.useState<
    number | undefined
  >(undefined);
  const [dateFromNotification, setDateFromNotifictation] = React.useState<
    Date | undefined
  >(undefined);

  const [isDatePickerOpened, setIsDatePickerOpened] =
    React.useState<boolean>(false);

  const getDate = (slotValue: number) => {
    const newDate = getTodayDateOnly();
    newDate.setDate(newDate.getDate() + slotValue);
    return newDate;
  };
  const getSelectedDateCapped = () => {
    const selectedDate = getDate(currentIndex - INIITIAL_INDEX);
    const today = getTodayDateOnly();
    return selectedDate > today ? today : selectedDate;
  };

  const formatDate = React.useCallback(
    (date: Date): string => {
      return date.toLocaleDateString(i18n.language, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    },
    [i18n.language],
  );

  const getTitle = React.useCallback(
    (date: Date): string => {
      let title = formatDate(date);
      if (isEqualDate(date, getTodayDateOnly())) {
        title = "Today";
      }
      return title;
    },
    [formatDate],
  );

  const moveToDate = React.useCallback(
    (newDate: Date) => {
      const today = getTodayDateOnly();
      const days = dayDifference(today, newDate);
      let targetIndex = 0;
      if (newDate > today) {
        targetIndex = INIITIAL_INDEX + days;
      } else if (newDate < today) {
        targetIndex = INIITIAL_INDEX - days;
      } else {
        targetIndex = INIITIAL_INDEX;
      }
      if (targetIndex && listRef.current) {
        setCurrentIndex(targetIndex);
        listRef.current.scrollToIndex({
          index: targetIndex,
          animated: false,
          viewPosition: 0.5,
        });
      }
      navigation.setOptions({ title: getTitle(newDate) });
    },
    [navigation, getTitle],
  );

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => setIsDatePickerOpened(true)}
          style={{ marginLeft: 16, marginRight: 20 }}
        >
          <Lucide
            name="calendar-search"
            size={25}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
      ),
    });
  }, [navigation, theme.colors]);

  useFocusEffect(
    React.useCallback(() => {
      const params = route.params as
        | {
            groupIdFromNotification: number;
            selectedDate?: string;
          }
        | undefined;
      if (params && params.selectedDate) {
        const selectedDate = deserializeDateOnly(params.selectedDate);
        setGroupIdFromNotification(params.groupIdFromNotification);
        setDateFromNotifictation(selectedDate);
        moveToDate(selectedDate);
        navigation.setParams({ selectedDate: undefined });
        setTimeout(() => {
          setGroupIdFromNotification(undefined);
          setDateFromNotifictation(undefined);
        }, NOTIFICATION_FLICKER_TIMEOUT);
      }
    }, [route.params, moveToDate, navigation]),
  );

  const { width: windowDimensionsWidth } = useWindowDimensions();
  const { left: safeInsetsLeft, right: safeInsetsRight } = useSafeAreaInsets();
  const screenWidth = React.useMemo(
    () => windowDimensionsWidth - safeInsetsLeft - safeInsetsRight,
    [windowDimensionsWidth, safeInsetsLeft, safeInsetsRight],
  );

  React.useEffect(() => {
    if (listRef.current) {
      const timeoutId = setTimeout(() => {
        listRef.current?.scrollToIndex({
          index: currentIndex,
          animated: false,
          viewPosition: 0,
        });
      }, 30);
      return () => clearTimeout(timeoutId);
    }
  }, [screenWidth, currentIndex]);

  useFocusEffect(
    React.useCallback(() => {
      const selectedDate = getDate(currentIndex - INIITIAL_INDEX);
      if (listRef.current) {
        listRef.current.scrollToIndex({
          index: currentIndex,
          animated: false,
          viewPosition: 0,
        });
      }
      navigation.setOptions({ title: getTitle(selectedDate) });
    }, [navigation, currentIndex, getTitle]),
  );

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const landedIndex = Math.round(offsetX / screenWidth);
    setCurrentIndex(landedIndex);

    const newDate = getDate(landedIndex - INIITIAL_INDEX);

    navigation.setOptions({ title: getTitle(newDate) });
  };

  const handleDatePick = (_: DateTimePickerChangeEvent, newDate?: Date) => {
    setIsDatePickerOpened(false);
    if (newDate) {
      moveToDate(newDate);
    }
  };
  const handleDateDismiss = () => {
    setIsDatePickerOpened(false);
  };

  const fabActions = [
    {
      label: "One-time entry",
      onPress: () =>
        navigation.navigate("SelectEntryTypeScreen", {
          mode: "one-time",
          selectedDate: serializeDateOnly(getSelectedDateCapped()),
        }),
    },
    {
      label: "Schedule",
      onPress: () =>
        navigation.navigate("SelectEntryTypeScreen", {
          mode: "schedule",
          selectedDate: serializeDateOnly(getSelectedDateCapped()),
        }),
    },
  ];

  const renderHome = ({ index }: { index: number }) => {
    const date = getDate(index - INIITIAL_INDEX);
    return (
      <View key={index} style={{ width: screenWidth }}>
        <Home
          date={date}
          groupIdFromNotification={
            dateFromNotification && isEqualDate(dateFromNotification, date)
              ? groupIdFromNotification
              : undefined
          }
        />
      </View>
    );
  };
  return (
    <DefaultMainContainer>
      {isDatePickerOpened ? (
        <RNDateTimePicker
          mode="date"
          value={getDate(currentIndex - INIITIAL_INDEX)}
          onValueChange={handleDatePick}
          onDismiss={handleDateDismiss}
        />
      ) : (
        ""
      )}
      <VirtualizedList
        ref={listRef}
        initialNumToRender={3}
        getItemCount={() => TOTAL_ITEMS}
        getItem={(_, index) => index}
        renderItem={renderHome}
        keyExtractor={(item) => item.toString()}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={screenWidth}
        decelerationRate={0.9}
        disableIntervalMomentum={true}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        initialScrollIndex={INIITIAL_INDEX}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews={true}
      />
      <FloatingActionButton actions={fabActions} />
    </DefaultMainContainer>
  );
}
