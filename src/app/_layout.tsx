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
        {/* Ukrywamy stary plik goals.tsx, żeby nie dublował zakładki */}
        <Tabs.Screen
          name="goals"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </WorkoutProvider>
  );
}
