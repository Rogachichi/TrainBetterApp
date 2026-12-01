import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useWorkouts } from "../context/WorkoutContext";

const GOALS_STORAGE_KEY = "@trainbetter_goals_v1";

type GoalsData = {
  monthlyTarget: number;
  startWeight: string;
  currentWeight: string;
  targetWeight: string;
};

const DEFAULT_GOALS: GoalsData = {
  monthlyTarget: 12,
  startWeight: "80",
  currentWeight: "80",
  targetWeight: "75",
};

export default function GoalsScreen() {
  const { workouts } = useWorkouts();
  const [goals, setGoals] = useState<GoalsData>(DEFAULT_GOALS);

  useEffect(() => {
    AsyncStorage.getItem(GOALS_STORAGE_KEY).then((saved) => {
      if (saved) setGoals(JSON.parse(saved));
    });
  }, []);

  const updateGoals = (patch: Partial<GoalsData>) => {
    const next = { ...goals, ...patch };
    setGoals(next);
    AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(next));
  };

  // 1. Zliczanie zaliczonych treningów w bieżącym miesiącu (YYYY-MM)
  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  let completedWorkoutsThisMonth = 0;

  Object.entries(workouts).forEach(([date, sessions]) => {
    if (!date.startsWith(currentMonthPrefix)) return;
    sessions.forEach((session) => {
      const isGymDone =
        session.type === "gym" &&
        session.entries.some((e) => e.sets.some((s) => s.completed));
      const isCardioDone = session.type === "cardio" && session.completed;
      if (isGymDone || isCardioDone) {
        completedWorkoutsThisMonth += 1;
      }
    });
  });

  const workoutProgress = Math.min(
    1,
    goals.monthlyTarget > 0
      ? completedWorkoutsThisMonth / goals.monthlyTarget
      : 0,
  );
  const workoutPercent = Math.round(workoutProgress * 100);

  // 2. Obliczanie postępu wagi (działa dla redukcji i masy)
  const startW = parseFloat(goals.startWeight.replace(",", "."));
  const currentW = parseFloat(goals.currentWeight.replace(",", "."));
  const targetW = parseFloat(goals.targetWeight.replace(",", "."));

  let weightProgress = 0;
  let weightRemainingText = "Uzupełnij wagi powyżej";

  if (
    !isNaN(startW) &&
    !isNaN(currentW) &&
    !isNaN(targetW) &&
    startW !== targetW
  ) {
    const totalDiff = targetW - startW;
    const doneDiff = currentW - startW;
    weightProgress = Math.max(0, Math.min(1, doneDiff / totalDiff));

    const remaining = Math.abs(targetW - currentW).toFixed(1);
    if (weightProgress >= 1) {
      weightRemainingText = "Cel wagowy osiągnięty!";
    } else {
      weightRemainingText = `Pozostało ${remaining} kg do celu`;
    }
  }
  const weightPercent = Math.round(weightProgress * 100);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Twoje cele</Text>

      {/* KARTA 1: CEL TRENINGOWY */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons name="flame-outline" size={22} color="#22C55E" />
            <Text style={styles.cardTitle}>Treningi w tym miesiącu</Text>
          </View>
          <Text style={styles.percentText}>{workoutPercent}%</Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[styles.progressFill, { width: `${workoutPercent}%` }]}
          />
        </View>

        <View style={styles.statsRow}>
          <Text style={styles.statsText}>
            Zaliczone:{" "}
            <Text style={styles.highlight}>
              {completedWorkoutsThisMonth} / {goals.monthlyTarget}
            </Text>
          </Text>

          <View style={styles.stepper}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() =>
                updateGoals({
                  monthlyTarget: Math.max(1, goals.monthlyTarget - 1),
                })
              }
            >
              <Ionicons name="remove" size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.stepValue}>{goals.monthlyTarget}</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() =>
                updateGoals({ monthlyTarget: goals.monthlyTarget + 1 })
              }
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* KARTA 2: CEL WAGOWY */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Ionicons name="scale-outline" size={22} color="#22C55E" />
            <Text style={styles.cardTitle}>Cel wagowy (kg)</Text>
          </View>
          <Text style={styles.percentText}>{weightPercent}%</Text>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${weightPercent}%`, backgroundColor: "#3B82F6" },
            ]}
          />
        </View>

        <Text style={styles.remainingText}>{weightRemainingText}</Text>

        <View style={styles.weightInputsRow}>
          <View style={styles.inputBox}>
            <Text style={styles.inputLabel}>Start</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={goals.startWeight}
              onChangeText={(val) => updateGoals({ startWeight: val })}
              placeholder="80"
              placeholderTextColor="#52525B"
            />
          </View>

          <View style={styles.inputBox}>
            <Text style={styles.inputLabel}>Aktualna</Text>
            <TextInput
              style={[styles.input, styles.inputHighlight]}
              keyboardType="numeric"
              value={goals.currentWeight}
              onChangeText={(val) => updateGoals({ currentWeight: val })}
              placeholder="78"
              placeholderTextColor="#52525B"
            />
          </View>

          <View style={styles.inputBox}>
            <Text style={styles.inputLabel}>Cel</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={goals.targetWeight}
              onChangeText={(val) => updateGoals({ targetWeight: val })}
              placeholder="75"
              placeholderTextColor="#52525B"
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  content: { padding: 16, paddingBottom: 40 },
  header: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#18181B",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  percentText: { color: "#22C55E", fontSize: 16, fontWeight: "bold" },
  progressTrack: {
    height: 12,
    backgroundColor: "#27272A",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 12,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#22C55E",
    borderRadius: 999,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statsText: { color: "#A1A1AA", fontSize: 14 },
  highlight: { color: "#FFFFFF", fontWeight: "bold" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepBtn: {
    backgroundColor: "#27272A",
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  stepValue: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    minWidth: 22,
    textAlign: "center",
  },
  remainingText: { color: "#A1A1AA", fontSize: 13, marginBottom: 14 },
  weightInputsRow: { flexDirection: "row", gap: 10 },
  inputBox: { flex: 1 },
  inputLabel: {
    color: "#A1A1AA",
    fontSize: 12,
    marginBottom: 6,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 10,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "bold",
  },
  inputHighlight: {
    borderWidth: 1,
    borderColor: "#3B82F6",
  },
});
