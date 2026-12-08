import { Ionicons } from "@expo/vector-icons";
import { Tabs, usePathname, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { PanResponder, View } from "react-native";
import { LocaleConfig } from "react-native-calendars";
import { WorkoutProvider } from "../context/WorkoutContext";

LocaleConfig.locales["pl"] = {
  monthNames: [
    "Styczeń",
    "Luty",
    "Marzec",
    "Kwiecień",
    "Maj",
    "Czerwiec",
    "Lipiec",
    "Sierpień",
    "Wrzesień",
    "Październik",
    "Listopad",
    "Grudzień",
  ],
  monthNamesShort: [
    "Sty",
    "Lut",
    "Mar",
    "Kwi",
    "Maj",
    "Cze",
    "Lip",
    "Sie",
    "Wrz",
    "Paź",
    "Lis",
    "Gru",
  ],
  dayNames: [
    "Niedziela",
    "Poniedziałek",
    "Wtorek",
    "Środa",
    "Czwartek",
    "Piątek",
    "Sobota",
  ],
  dayNamesShort: ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "So"],
  today: "Dzisiaj",
};
LocaleConfig.defaultLocale = "pl";

const TAB_ROUTES = ["/diet", "/calendar", "/", "/records", "/learn"] as const;

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        const { dx, dy } = gestureState;
        return Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 2;
      },
      onPanResponderRelease: (_, gestureState) => {
        const { dx } = gestureState;
        const currentIndex = TAB_ROUTES.indexOf(
          pathnameRef.current as (typeof TAB_ROUTES)[number],
        );
        if (currentIndex === -1) return;

        if (dx < -50 && currentIndex < TAB_ROUTES.length - 1) {
          router.navigate(TAB_ROUTES[currentIndex + 1]);
        } else if (dx > 50 && currentIndex > 0) {
          router.navigate(TAB_ROUTES[currentIndex - 1]);
        }
      },
    }),
  ).current;

  return (
    <WorkoutProvider>
      <View
        style={{ flex: 1, backgroundColor: "#121212" }}
        {...panResponder.panHandlers}
      >
        <Tabs
          screenOptions={{
            headerStyle: { backgroundColor: "#121212" },
            headerTintColor: "#ffffff",
            tabBarStyle: {
              backgroundColor: "#121212",
              borderTopColor: "#27272A",
            },
            tabBarActiveTintColor: "#22C55E",
            tabBarInactiveTintColor: "#71717A",
          }}
        >
          <Tabs.Screen
            name="diet"
            options={{
              title: "Dieta",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="restaurant-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="calendar"
            options={{
              title: "Kalendarz",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="calendar-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="index"
            options={{
              title: "Dziś",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="barbell-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="records"
            options={{
              title: "Cele i PB",
              headerTitle: "Rekordy i cele",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="trophy-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="learn"
            options={{
              title: "Nauka",
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="book-outline" size={size} color={color} />
              ),
            }}
          />
          <Tabs.Screen
            name="goals"
            options={{
              href: null,
            }}
          />
        </Tabs>
      </View>
    </WorkoutProvider>
  );
}
