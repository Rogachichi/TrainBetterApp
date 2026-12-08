import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useWorkouts } from "../context/WorkoutContext";

const GOALS_STORAGE_KEY = "@trainbetter_goals_v1";
const WEIGHT_GOAL_KEY = "@trainbetter_weight_goal_v1";

type Goal = {
  id: string;
  title: string;
  start?: string;
  current: string;
  target: string;
  unit: string;
  direction?: "up" | "down";
};

type WeightGoal = {
  mode: "lose" | "gain";
  start: string;
  current: string;
  target: string;
};

const sanitizeNum = (val: string) => val.replace(/[^0-9.,]/g, "");

const parseNum = (val?: string) => {
  if (!val) return NaN;
  return parseFloat(val.replace(",", "."));
};

export default function RecordsAndGoalsScreen() {
  const { getPersonalBests, allExercises } = useWorkouts();
  const records = getPersonalBests();

  const [tab, setTab] = useState<"records" | "goals">("records");

  const [weightGoal, setWeightGoal] = useState<WeightGoal>({
    mode: "lose",
    start: "",
    current: "",
    target: "",
  });

  const [goals, setGoals] = useState<Goal[]>([]);
  const [title, setTitle] = useState("");
  const [current, setCurrent] = useState("");
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("kg");
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(GOALS_STORAGE_KEY).then((saved) => {
      if (saved) setGoals(JSON.parse(saved));
    });
    AsyncStorage.getItem(WEIGHT_GOAL_KEY).then((saved) => {
      if (saved) setWeightGoal(JSON.parse(saved));
    });
  }, []);

  const updateWeightGoal = (patch: Partial<WeightGoal>) => {
    const next = { ...weightGoal, ...patch };
    setWeightGoal(next);
    AsyncStorage.setItem(WEIGHT_GOAL_KEY, JSON.stringify(next));
  };

  const saveGoals = (next: Goal[]) => {
    setGoals(next);
    AsyncStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(next));
  };

  const addGoal = () => {
    setFormError(null);
    if (!title.trim()) {
      setFormError("Podaj nazwę celu.");
      return;
    }
    const tarNum = parseNum(target);
    const curNum = parseNum(current);

    if (isNaN(tarNum) || tarNum <= 0) {
      setFormError("Wartość docelowa musi być większa od 0.");
      return;
    }

    if (direction === "down") {
      if (isNaN(curNum) || curNum <= 0) {
        setFormError("Podaj aktualny wynik (np. obecny czas w minutach).");
        return;
      }
      if (tarNum >= curNum) {
        setFormError(
          "Przy celu czasowym cel musi być niższy niż wynik aktualny.",
        );
        return;
      }
    } else if (!isNaN(curNum) && tarNum <= curNum) {
      setFormError("Cel musi być wyższy niż aktualny wynik.");
      return;
    }

    const curVal = current.trim() || "0";
    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: title.trim(),
      start: curVal,
      current: curVal,
      target: target.trim(),
      unit: unit.trim() || (direction === "down" ? "min" : "kg"),
      direction,
    };
    saveGoals([newGoal, ...goals]);
    setTitle("");
    setCurrent("");
    setTarget("");
  };

  const updateGoalCurrent = (id: string, val: string) => {
    const clean = sanitizeNum(val);
    const next = goals.map((g) => (g.id === id ? { ...g, current: clean } : g));
    saveGoals(next);
  };

  const removeGoal = (id: string) => {
    saveGoals(goals.filter((g) => g.id !== id));
  };

  const getWeightProgress = () => {
    const s = parseNum(weightGoal.start);
    const c = parseNum(weightGoal.current);
    const t = parseNum(weightGoal.target);

    if (
      (weightGoal.start && (isNaN(s) || s <= 0)) ||
      (weightGoal.current && (isNaN(c) || c <= 0)) ||
      (weightGoal.target && (isNaN(t) || t <= 0))
    ) {
      return {
        pct: 0,
        remaining: null as number | null,
        error: "Waga musi być większa od 0.",
      };
    }

    if (!isNaN(s) && !isNaN(t)) {
      if (weightGoal.mode === "lose" && t >= s) {
        return {
          pct: 0,
          remaining: null as number | null,
          error: "Przy redukcji cel musi być niższy niż waga startowa.",
        };
      }
      if (weightGoal.mode === "gain" && t <= s) {
        return {
          pct: 0,
          remaining: null as number | null,
          error: "Przy masie cel musi być wyższy niż waga startowa.",
        };
      }
    }

    if (isNaN(s) || isNaN(c) || isNaN(t)) {
      return { pct: 0, remaining: null as number | null, error: null };
    }

    if (weightGoal.mode === "lose") {
      const total = s - t;
      const done = s - c;
      const rem = Math.max(0, +(c - t).toFixed(1));
      const pct = Math.min(100, Math.max(0, Math.round((done / total) * 100)));
      return { pct, remaining: rem, error: null };
    } else {
      const total = t - s;
      const done = c - s;
      const rem = Math.max(0, +(t - c).toFixed(1));
      const pct = Math.min(100, Math.max(0, Math.round((done / total) * 100)));
      return { pct, remaining: rem, error: null };
    }
  };

  const getGoalPct = (goal: Goal) => {
    const c = parseNum(goal.current);
    const t = parseNum(goal.target);
    if (isNaN(c) || isNaN(t)) return 0;

    if (goal.direction === "down") {
      const s = parseNum(goal.start);
      if (c <= t) return 100;
      if (isNaN(s) || s <= t) return 0;
      return Math.min(100, Math.max(0, Math.round(((s - c) / (s - t)) * 100)));
    } else {
      if (t <= 0) return 0;
      return Math.min(100, Math.max(0, Math.round((c / t) * 100)));
    }
  };

  const weightStats = getWeightProgress();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              tab === "records" && styles.segmentBtnActive,
            ]}
            onPress={() => setTab("records")}
          >
            <Text
              style={[
                styles.segmentText,
                tab === "records" && styles.segmentTextActive,
              ]}
            >
              Rekordy (PB)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              tab === "goals" && styles.segmentBtnActive,
            ]}
            onPress={() => setTab("goals")}
          >
            <Text
              style={[
                styles.segmentText,
                tab === "goals" && styles.segmentTextActive,
              ]}
            >
              Cele ({goals.length + 1})
            </Text>
          </TouchableOpacity>
        </View>

        {tab === "records" ? (
          <>
            <Text style={styles.header}>Twoje Personal Bests (PB)</Text>
            <Text style={styles.sub}>
              Automatycznie wyliczane z zaliczonych serii treningowych
            </Text>

            {records.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="medal-outline" size={48} color="#3F3F46" />
                <Text style={styles.emptyText}>
                  Brak rekordów. Wpisz ciężar i odhacz serię w zakładce Dziś!
                </Text>
              </View>
            ) : (
              records.map((pb) => {
                const ex = allExercises.find((e) => e.id === pb.exerciseId);
                return (
                  <View key={pb.exerciseId} style={styles.card}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.exName}>{ex?.name}</Text>
                      <Text style={styles.dateText}>
                        {pb.date} • {pb.reps} powt.
                      </Text>
                    </View>
                    <View style={styles.badge}>
                      <Text style={styles.weightText}>{pb.weight} kg</Text>
                    </View>
                  </View>
                );
              })
            )}
          </>
        ) : (
          <>
            {/* STAŁY CEL: WAGA CIAŁA */}
            <View
              style={[
                styles.weightCard,
                weightStats.error && { borderColor: "#EF4444" },
              ]}
            >
              <View style={styles.weightHeader}>
                <View style={styles.weightTitleRow}>
                  <Ionicons name="scale-outline" size={20} color="#22C55E" />
                  <Text style={styles.weightTitle}>Waga ciała (kg)</Text>
                </View>
                <Text
                  style={[
                    styles.goalPct,
                    weightStats.pct >= 100 && { color: "#22C55E" },
                  ]}
                >
                  {weightStats.pct}%
                </Text>
              </View>

              <View style={styles.modeRow}>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    weightGoal.mode === "lose" && styles.modeBtnActive,
                  ]}
                  onPress={() => updateWeightGoal({ mode: "lose" })}
                >
                  <Ionicons
                    name="trending-down-outline"
                    size={16}
                    color={weightGoal.mode === "lose" ? "#09090B" : "#A1A1AA"}
                  />
                  <Text
                    style={[
                      styles.modeText,
                      weightGoal.mode === "lose" && styles.modeTextActive,
                    ]}
                  >
                    Redukcja (w dół)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    weightGoal.mode === "gain" && styles.modeBtnActive,
                  ]}
                  onPress={() => updateWeightGoal({ mode: "gain" })}
                >
                  <Ionicons
                    name="trending-up-outline"
                    size={16}
                    color={weightGoal.mode === "gain" ? "#09090B" : "#A1A1AA"}
                  />
                  <Text
                    style={[
                      styles.modeText,
                      weightGoal.mode === "gain" && styles.modeTextActive,
                    ]}
                  >
                    Masa (w górę)
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.weightInputsRow}>
                <View style={styles.weightInputCol}>
                  <Text style={styles.miniLabel}>Start</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="np. 90"
                    placeholderTextColor="#52525B"
                    value={weightGoal.start}
                    onChangeText={(v) =>
                      updateWeightGoal({ start: sanitizeNum(v) })
                    }
                  />
                </View>
                <View style={styles.weightInputCol}>
                  <Text style={styles.miniLabel}>Aktualnie</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="np. 86"
                    placeholderTextColor="#52525B"
                    value={weightGoal.current}
                    onChangeText={(v) =>
                      updateWeightGoal({ current: sanitizeNum(v) })
                    }
                  />
                </View>
                <View style={styles.weightInputCol}>
                  <Text style={styles.miniLabel}>Cel</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="np. 80"
                    placeholderTextColor="#52525B"
                    value={weightGoal.target}
                    onChangeText={(v) =>
                      updateWeightGoal({ target: sanitizeNum(v) })
                    }
                  />
                </View>
              </View>

              {weightStats.error ? (
                <Text style={styles.errorText}>{weightStats.error}</Text>
              ) : (
                <>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${weightStats.pct}%` },
                      ]}
                    />
                  </View>
                  {weightStats.remaining !== null && (
                    <Text style={styles.remainingText}>
                      {weightStats.remaining === 0
                        ? "Cel wagowy osiągnięty!"
                        : weightGoal.mode === "lose"
                          ? `Zostało do zrzucenia: ${weightStats.remaining} kg`
                          : `Zostało do nabrania: ${weightStats.remaining} kg`}
                    </Text>
                  )}
                </>
              )}
            </View>

            {/* FORMULARZ WŁASNYCH CELÓW */}
            <Text style={styles.sectionHeader}>Cele siłowe i cardio</Text>
            <View style={styles.formCard}>
              <View style={styles.modeRow}>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    direction === "up" && styles.modeBtnActive,
                  ]}
                  onPress={() => {
                    setDirection("up");
                    setFormError(null);
                    if (unit === "min") setUnit("kg");
                  }}
                >
                  <Text
                    style={[
                      styles.modeText,
                      direction === "up" && styles.modeTextActive,
                    ]}
                  >
                    W górę (Siła / Dystans)
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    direction === "down" && styles.modeBtnActive,
                  ]}
                  onPress={() => {
                    setDirection("down");
                    setFormError(null);
                    if (unit === "kg") setUnit("min");
                  }}
                >
                  <Text
                    style={[
                      styles.modeText,
                      direction === "down" && styles.modeTextActive,
                    ]}
                  >
                    W dół (Czas cardio)
                  </Text>
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.inputFull}
                placeholder={
                  direction === "down"
                    ? "np. Bieg 5 km w 25 min / Basen 1 km"
                    : "np. Wyciskanie 100 kg / Bieg 10 km"
                }
                placeholderTextColor="#71717A"
                value={title}
                onChangeText={(v) => {
                  setTitle(v);
                  setFormError(null);
                }}
              />
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Aktualnie"
                  placeholderTextColor="#71717A"
                  value={current}
                  onChangeText={(v) => {
                    setCurrent(sanitizeNum(v));
                    setFormError(null);
                  }}
                />
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  placeholder="Cel"
                  placeholderTextColor="#71717A"
                  value={target}
                  onChangeText={(v) => {
                    setTarget(sanitizeNum(v));
                    setFormError(null);
                  }}
                />
                <TextInput
                  style={[styles.input, { flex: 0.7 }]}
                  placeholder="Jedn."
                  placeholderTextColor="#71717A"
                  value={unit}
                  onChangeText={setUnit}
                />
              </View>

              {formError && <Text style={styles.errorText}>{formError}</Text>}

              <TouchableOpacity style={styles.addBtn} onPress={addGoal}>
                <Text style={styles.addBtnText}>+ Dodaj cel</Text>
              </TouchableOpacity>
            </View>

            {/* LISTA WŁASNYCH CELÓW */}
            {goals.length === 0 ? (
              <Text style={styles.emptySmall}>
                Brak dodatkowych celów. Dodaj cel siłowy lub czasowy powyżej!
              </Text>
            ) : (
              goals.map((goal) => {
                const pct = getGoalPct(goal);
                const isDone = pct >= 100;
                const isDown = goal.direction === "down";

                return (
                  <View key={goal.id} style={styles.goalCard}>
                    <View style={styles.goalHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.exName}>{goal.title}</Text>
                        {isDown && (
                          <Text style={styles.directionTag}>
                            Cel czasowy (im mniej, tym lepiej)
                          </Text>
                        )}
                      </View>
                      <TouchableOpacity onPress={() => removeGoal(goal.id)}>
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#EF4444"
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.goalProgressRow}>
                      <Text style={styles.goalValues}>
                        {goal.current || "0"} → {goal.target} {goal.unit}
                      </Text>
                      <Text
                        style={[styles.goalPct, isDone && { color: "#22C55E" }]}
                      >
                        {pct}%
                      </Text>
                    </View>

                    <View style={styles.progressTrack}>
                      <View
                        style={[styles.progressFill, { width: `${pct}%` }]}
                      />
                    </View>

                    <View style={styles.updateRow}>
                      <Text style={styles.updateLabel}>Zaktualizuj wynik:</Text>
                      <TextInput
                        style={styles.smallInput}
                        keyboardType="numeric"
                        value={goal.current}
                        onChangeText={(v) => updateGoalCurrent(goal.id, v)}
                      />
                      <Text style={styles.unitLabel}>{goal.unit}</Text>
                    </View>
                  </View>
                );
              })
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  content: { padding: 16, paddingBottom: 40 },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  segmentBtnActive: { backgroundColor: "#22C55E" },
  segmentText: { color: "#A1A1AA", fontWeight: "700", fontSize: 14 },
  segmentTextActive: { color: "#09090B" },
  header: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  sectionHeader: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 6,
    marginBottom: 10,
  },
  sub: { color: "#A1A1AA", fontSize: 13, marginTop: 4, marginBottom: 18 },
  emptyBox: { alignItems: "center", marginTop: 40, padding: 20 },
  emptyText: {
    color: "#71717A",
    textAlign: "center",
    marginTop: 12,
    fontSize: 14,
  },
  emptySmall: {
    color: "#71717A",
    textAlign: "center",
    marginTop: 10,
    fontSize: 13,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#18181B",
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  exName: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  directionTag: { color: "#22C55E", fontSize: 11, marginTop: 2 },
  dateText: { color: "#A1A1AA", fontSize: 12, marginTop: 4 },
  badge: {
    backgroundColor: "#14261B",
    borderColor: "#22C55E",
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  weightText: { color: "#22C55E", fontSize: 16, fontWeight: "bold" },
  weightCard: {
    backgroundColor: "#18181B",
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#22C55E",
  },
  weightHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  weightTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  weightTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  modeRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#27272A",
    paddingVertical: 9,
    borderRadius: 9,
  },
  modeBtnActive: { backgroundColor: "#22C55E" },
  modeText: { color: "#A1A1AA", fontSize: 12, fontWeight: "700" },
  modeTextActive: { color: "#09090B" },
  weightInputsRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  weightInputCol: { flex: 1 },
  miniLabel: {
    color: "#A1A1AA",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
    textAlign: "center",
  },
  remainingText: {
    color: "#A1A1AA",
    fontSize: 12,
    textAlign: "center",
    marginTop: 2,
  },
  formCard: {
    backgroundColor: "#18181B",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  inputFull: {
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 10,
  },
  inputRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  input: {
    flex: 1,
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    textAlign: "center",
  },
  addBtn: {
    backgroundColor: "#22C55E",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  addBtnText: { color: "#09090B", fontWeight: "bold", fontSize: 14 },
  goalCard: {
    backgroundColor: "#18181B",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  goalProgressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  goalValues: { color: "#A1A1AA", fontSize: 13, fontWeight: "600" },
  goalPct: { color: "#E4E4E7", fontSize: 13, fontWeight: "bold" },
  progressTrack: {
    height: 8,
    backgroundColor: "#27272A",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 10,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#22C55E",
    borderRadius: 999,
  },
  updateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  updateLabel: { color: "#71717A", fontSize: 12 },
  smallInput: {
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    minWidth: 64,
    textAlign: "center",
    fontWeight: "600",
  },
  unitLabel: { color: "#A1A1AA", fontSize: 12 },
});
