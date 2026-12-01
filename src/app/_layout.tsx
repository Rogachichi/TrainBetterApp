import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { WorkoutProvider } from "../context/WorkoutContext";

export default function TabLayout() {
  return (
    <WorkoutProvider>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: "#121212" },
          headerTintColor: "#ffffff",
          tabBarStyle: {
            backgroundColor: "#18181B",
            borderTopColor: "#27272A",
            height: 85,
            paddingBottom: 25,
            paddingTop: 8,
          },
          tabBarActiveTintColor: "#22C55E", // Zielony akcent aktywnej zakładki
          tabBarInactiveTintColor: "#A1A1AA",
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Dziś",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="barbell-outline"
                size={size}
                color={color as string}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="calendar"
          options={{
            title: "Kalendarz",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="calendar-outline"
                size={size}
                color={color as string}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="diet"
          options={{
            title: "Dieta",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="restaurant-outline"
                size={size}
                color={color as string}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="goals"
          options={{
            title: "Cele",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="trophy-outline"
                size={size}
                color={color as string}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="records"
          options={{
            title: "Rekordy",
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="medal-outline"
                size={size}
                color={color as string}
              />
            ),
          }}
        />
      </Tabs>
    </WorkoutProvider>
  );
}
