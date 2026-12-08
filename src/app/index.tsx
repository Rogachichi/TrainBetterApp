import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Body, { ExtendedBodyPart } from "react-native-body-highlighter";
import { CreateExerciseForm } from "../components/CreateExerciseModal";
import { RestTimer } from "../components/RestTimer";
import { CARDIO_ACTIVITIES, Exercise } from "../constants/exercises";
import { useWorkouts } from "../context/WorkoutContext";

const getTodayKey = () => new Date().toISOString().split("T")[0];
const sanitizeNum = (val: string) => val.replace(/[^0-9.,]/g, "");

export default function TodayScreen() {
  const today = getTodayKey();
  const {
    getSessionsForDate,
    addSession,
    removeSession,
    toggleExerciseInSession,
    addSet,
    updateSet,
    toggleSetCompleted,
    updateCardioSession,
    getLastPerformance,
    getStreak,
    allExercises,
    addCustomExercise,
    updateCustomExercise,
    deleteCustomExercise,
    getMusclesForIds,
  } = useWorkouts();

  const [side, setSide] = useState<"front" | "back">("front");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [cardioModalVisible, setCardioModalVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  const todaySessions = getSessionsForDate(today);
  const streak = getStreak();

  const completedExIds = todaySessions.flatMap((s) =>
    s.entries
      .filter((e) => e.sets.some((set) => set.completed))
      .map((e) => e.exerciseId),
  );
  const completedCardioIds = todaySessions
    .filter((s) => s.type === "cardio" && s.completed && s.cardioActivityId)
    .map((s) => s.cardioActivityId!);

  const bodyData: ExtendedBodyPart[] = getMusclesForIds(
    completedExIds,
    completedCardioIds,
  ).map((slug) => ({ slug, intensity: 2 }));

  const activeSession = todaySessions.find((s) => s.id === editingSessionId);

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
        <View style={styles.topHeaderRow}>
          <Text style={styles.dateLabel}>Dzisiaj • {today}</Text>

          <View
            style={[
              styles.streakBadge,
              streak.count > 0 && styles.streakBadgeActive,
            ]}
          >
            <Ionicons
              name="flame"
              size={18}
              color={
                streak.count > 0
                  ? streak.isTodayDone
                    ? "#F97316"
                    : "#FB923C"
                  : "#71717A"
              }
            />
            <Text
              style={[
                styles.streakText,
                streak.count > 0 && styles.streakTextActive,
              ]}
            >
              {streak.count} {streak.count === 1 ? "dzień" : "dni"}
            </Text>
          </View>
        </View>

        <View style={styles.summaryBox}>
          <View style={styles.summaryHeader}>
            <Text style={styles.sectionTitle}>Zaliczone partie</Text>
            <TouchableOpacity
              style={styles.rotateBtn}
              onPress={() => setSide(side === "front" ? "back" : "front")}
            >
              <Ionicons name="sync-outline" size={16} color="#FFFFFF" />
              <Text style={styles.rotateText}>
                {side === "front" ? "Przód" : "Tył"}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.bodyWrapper}>
            <Body
              data={bodyData}
              gender="male"
              side={side}
              scale={1.0}
              colors={["#15803D", "#22C55E"]}
              border="#3F3F46"
            />
          </View>
        </View>

        <RestTimer />

        {todaySessions.map((session) => (
          <View key={session.id} style={styles.sessionContainer}>
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionTitle}>{session.title}</Text>
              <View style={styles.sessionActions}>
                {session.type === "gym" && (
                  <TouchableOpacity
                    style={styles.smallAddBtn}
                    onPress={() => setEditingSessionId(session.id)}
                  >
                    <Text style={styles.smallAddText}>+ Ćwiczenia</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => removeSession(today, session.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>

            {session.type === "cardio" ? (
              <View style={styles.cardioCard}>
                <View style={styles.cardioRow}>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Czas (min)"
                    placeholderTextColor="#71717A"
                    value={session.duration}
                    onChangeText={(val) =>
                      updateCardioSession(
                        today,
                        session.id,
                        "duration",
                        sanitizeNum(val),
                      )
                    }
                  />
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    placeholder="Dystans (km)"
                    placeholderTextColor="#71717A"
                    value={session.distance}
                    onChangeText={(val) =>
                      updateCardioSession(
                        today,
                        session.id,
                        "distance",
                        sanitizeNum(val),
                      )
                    }
                  />
                </View>
                <TouchableOpacity
                  style={[
                    styles.cardioDoneBtn,
                    session.completed && styles.cardioDoneBtnActive,
                  ]}
                  onPress={() =>
                    updateCardioSession(
                      today,
                      session.id,
                      "completed",
                      !session.completed,
                    )
                  }
                >
                  <Ionicons
                    name={
                      session.completed ? "checkmark-circle" : "ellipse-outline"
                    }
                    size={22}
                    color={session.completed ? "#09090B" : "#FFFFFF"}
                  />
                  <Text
                    style={[
                      styles.cardioDoneText,
                      session.completed && { color: "#09090B" },
                    ]}
                  >
                    {session.completed
                      ? "Trening zaliczony"
                      : "Oznacz jako zaliczony"}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              session.entries.map((entry) => {
                const exInfo = allExercises.find(
                  (e) => e.id === entry.exerciseId,
                );
                const lastPerf = getLastPerformance(entry.exerciseId, today);
                return (
                  <View key={entry.exerciseId} style={styles.exerciseCard}>
                    <Text style={styles.exerciseName}>{exInfo?.name}</Text>
                    {lastPerf && (
                      <Text style={styles.lastPerfText}>
                        Ostatnio ({lastPerf.date}):{" "}
                        {lastPerf.sets
                          .map((s) => `${s.weight || 0} kg × ${s.reps || 0}`)
                          .join(", ")}
                      </Text>
                    )}
                    <View style={styles.tableHeader}>
                      <Text style={[styles.colText, { width: 40 }]}>Seria</Text>
                      <Text style={[styles.colText, { flex: 1 }]}>
                        Ciężar (kg)
                      </Text>
                      <Text style={[styles.colText, { flex: 1 }]}>Powt.</Text>
                      <Text
                        style={[
                          styles.colText,
                          { width: 40, textAlign: "center" },
                        ]}
                      >
                        OK
                      </Text>
                    </View>
                    {entry.sets.map((set, idx) => (
                      <View
                        key={set.id}
                        style={[
                          styles.setRow,
                          set.completed && styles.setRowCompleted,
                        ]}
                      >
                        <Text style={styles.setNum}>{idx + 1}</Text>
                        <TextInput
                          style={styles.input}
                          keyboardType="numeric"
                          placeholder="0"
                          placeholderTextColor="#52525B"
                          value={set.weight}
                          onChangeText={(v) =>
                            updateSet(
                              today,
                              session.id,
                              entry.exerciseId,
                              set.id,
                              "weight",
                              sanitizeNum(v),
                            )
                          }
                        />
                        <TextInput
                          style={styles.input}
                          keyboardType="numeric"
                          placeholder="10"
                          placeholderTextColor="#52525B"
                          value={set.reps}
                          onChangeText={(v) =>
                            updateSet(
                              today,
                              session.id,
                              entry.exerciseId,
                              set.id,
                              "reps",
                              sanitizeNum(v),
                            )
                          }
                        />
                        <TouchableOpacity
                          style={styles.checkBtn}
                          onPress={() =>
                            toggleSetCompleted(
                              today,
                              session.id,
                              entry.exerciseId,
                              set.id,
                            )
                          }
                        >
                          <Ionicons
                            name={
                              set.completed
                                ? "checkmark-circle"
                                : "ellipse-outline"
                            }
                            size={28}
                            color={set.completed ? "#22C55E" : "#71717A"}
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <TouchableOpacity
                      style={styles.addSetBtn}
                      onPress={() =>
                        addSet(today, session.id, entry.exerciseId)
                      }
                    >
                      <Text style={styles.addSetText}>+ Dodaj serię</Text>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </View>
        ))}

        <View style={styles.addRow}>
          <TouchableOpacity
            style={styles.mainAddBtn}
            onPress={() => {
              const count =
                todaySessions.filter((s) => s.type === "gym").length + 1;
              const id = addSession(today, "gym", `Siłownia #${count}`);
              setEditingSessionId(id);
            }}
          >
            <Text style={styles.mainAddBtnText}>+ Nowa siłownia</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.mainAddBtn, { backgroundColor: "#27272A" }]}
            onPress={() => setCardioModalVisible(true)}
          >
            <Text style={[styles.mainAddBtnText, { color: "#FFFFFF" }]}>
              + Rower / Basen
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal wyboru i edycji ćwiczeń */}
      <Modal visible={!!editingSessionId} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {createModalVisible ? (
              <CreateExerciseForm
                initialExercise={editingExercise}
                onBack={() => {
                  setCreateModalVisible(false);
                  setEditingExercise(null);
                }}
                onSave={(name, muscles) => {
                  if (editingExercise) {
                    updateCustomExercise(editingExercise.id, name, muscles);
                  } else {
                    const newId = addCustomExercise(name, "Własne", muscles);
                    if (editingSessionId) {
                      toggleExerciseInSession(today, editingSessionId, newId);
                    }
                  }
                }}
              />
            ) : (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Wybierz ćwiczenia</Text>
                  <TouchableOpacity
                    style={styles.doneBtn}
                    onPress={() => {
                      setCreateModalVisible(false);
                      setEditingExercise(null);
                      setEditingSessionId(null);
                    }}
                  >
                    <Text style={styles.doneBtnText}>Gotowe</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.createExBtn}
                  onPress={() => {
                    setEditingExercise(null);
                    setCreateModalVisible(true);
                  }}
                >
                  <Text style={styles.createExBtnText}>
                    + Stwórz własne ćwiczenie
                  </Text>
                </TouchableOpacity>

                <ScrollView>
                  {allExercises.map((ex) => {
                    const isSelected = activeSession?.entries.some(
                      (e) => e.exerciseId === ex.id,
                    );
                    const isCustom = ex.id.startsWith("custom-");
                    return (
                      <TouchableOpacity
                        key={ex.id}
                        style={[
                          styles.modalItem,
                          isSelected && styles.modalItemSelected,
                        ]}
                        onPress={() =>
                          editingSessionId &&
                          toggleExerciseInSession(
                            today,
                            editingSessionId,
                            ex.id,
                          )
                        }
                      >
                        <Text style={[styles.modalItemName, { flex: 1 }]}>
                          {ex.name}
                        </Text>
                        <View style={styles.modalItemActions}>
                          {isCustom && (
                            <>
                              <TouchableOpacity
                                onPress={() => {
                                  setEditingExercise(ex);
                                  setCreateModalVisible(true);
                                }}
                              >
                                <Ionicons
                                  name="pencil-outline"
                                  size={20}
                                  color="#A1A1AA"
                                />
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => deleteCustomExercise(ex.id)}
                              >
                                <Ionicons
                                  name="trash-outline"
                                  size={20}
                                  color="#EF4444"
                                />
                              </TouchableOpacity>
                            </>
                          )}
                          <Ionicons
                            name={
                              isSelected
                                ? "checkmark-circle"
                                : "add-circle-outline"
                            }
                            size={24}
                            color={isSelected ? "#22C55E" : "#71717A"}
                          />
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal aktywności cardio */}
      <Modal visible={cardioModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Wybierz aktywność</Text>
              <TouchableOpacity onPress={() => setCardioModalVisible(false)}>
                <Ionicons name="close" size={26} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            {CARDIO_ACTIVITIES.map((act) => (
              <TouchableOpacity
                key={act.id}
                style={styles.modalItem}
                onPress={() => {
                  addSession(today, "cardio", act.name, act.id);
                  setCardioModalVisible(false);
                }}
              >
                <Text style={styles.modalItemName}>{act.name}</Text>
                <Ionicons name="add-circle-outline" size={24} color="#22C55E" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  content: { padding: 16, paddingBottom: 40 },
  topHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dateLabel: { color: "#22C55E", fontWeight: "700" },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#18181B",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  streakBadgeActive: {
    backgroundColor: "#2A1810",
    borderColor: "#F97316",
  },
  streakText: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "bold",
  },
  streakTextActive: {
    color: "#F97316",
  },
  summaryBox: {
    backgroundColor: "#18181B",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 16,
    alignItems: "center",
  },
  summaryHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  rotateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#27272A",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  rotateText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  bodyWrapper: { marginVertical: 6 },
  sessionContainer: { marginBottom: 18 },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sessionTitle: { color: "#22C55E", fontSize: 17, fontWeight: "bold" },
  sessionActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  smallAddBtn: {
    backgroundColor: "#27272A",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  smallAddText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  cardioCard: {
    backgroundColor: "#18181B",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  cardioRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  cardioDoneBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#27272A",
    paddingVertical: 12,
    borderRadius: 10,
  },
  cardioDoneBtnActive: { backgroundColor: "#22C55E" },
  cardioDoneText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
  exerciseCard: {
    backgroundColor: "#18181B",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  exerciseName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 4,
  },
  lastPerfText: {
    color: "#22C55E",
    fontSize: 12,
    marginBottom: 10,
    fontWeight: "500",
  },
  tableHeader: { flexDirection: "row", marginBottom: 6, paddingHorizontal: 4 },
  colText: { color: "#71717A", fontSize: 12, fontWeight: "600" },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
    padding: 4,
    borderRadius: 8,
  },
  setRowCompleted: { backgroundColor: "#14261B" },
  setNum: {
    color: "#A1A1AA",
    width: 32,
    textAlign: "center",
    fontWeight: "bold",
  },
  input: {
    flex: 1,
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    textAlign: "center",
    fontWeight: "600",
  },
  checkBtn: { width: 40, alignItems: "center" },
  addSetBtn: {
    marginTop: 4,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: "#27272A",
    borderRadius: 8,
  },
  addSetText: { color: "#E4E4E7", fontSize: 13, fontWeight: "600" },
  addRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  mainAddBtn: {
    flex: 1,
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  mainAddBtnText: { color: "#09090B", fontSize: 14, fontWeight: "bold" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#18181B",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "75%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  doneBtn: {
    backgroundColor: "#22C55E",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  doneBtnText: { color: "#09090B", fontWeight: "bold" },
  createExBtn: {
    backgroundColor: "#27272A",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  createExBtnText: { color: "#22C55E", fontWeight: "bold", fontSize: 14 },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#27272A",
    borderRadius: 8,
  },
  modalItemSelected: { backgroundColor: "#14261B" },
  modalItemName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  modalItemActions: { flexDirection: "row", alignItems: "center", gap: 12 },
});
