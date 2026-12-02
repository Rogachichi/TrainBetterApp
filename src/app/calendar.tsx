import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Body, { ExtendedBodyPart } from "react-native-body-highlighter";
import { Calendar } from "react-native-calendars";
import { CreateExerciseForm } from "../components/CreateExerciseModal";
import { CARDIO_ACTIVITIES, Exercise } from "../constants/exercises";
import { useWorkouts } from "../context/WorkoutContext";

const getTodayKey = () => new Date().toISOString().split("T")[0];

export default function CalendarScreen() {
  const {
    workouts,
    addSession,
    removeSession,
    toggleExerciseInSession,
    allExercises,
    addCustomExercise,
    updateCustomExercise,
    deleteCustomExercise,
    getMusclesForIds,
  } = useWorkouts();

  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [side, setSide] = useState<"front" | "back">("front");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [cardioModalVisible, setCardioModalVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  const markedDates: Record<string, any> = {};
  Object.keys(workouts).forEach((date) => {
    if (workouts[date]?.length > 0) {
      markedDates[date] = { marked: true, dotColor: "#22C55E" };
    }
  });
  markedDates[selectedDate] = {
    ...(markedDates[selectedDate] || {}),
    selected: true,
    selectedColor: "#22C55E",
    selectedTextColor: "#09090B",
  };

  const daySessions = workouts[selectedDate] || [];
  const allExIds = daySessions.flatMap((s) =>
    s.entries.map((e) => e.exerciseId),
  );
  const allCardioIds = daySessions
    .filter((s) => s.type === "cardio" && s.cardioActivityId)
    .map((s) => s.cardioActivityId!);

  const bodyData: ExtendedBodyPart[] = getMusclesForIds(
    allExIds,
    allCardioIds,
  ).map((slug) => ({ slug, intensity: 2 }));

  const activeSession = daySessions.find((s) => s.id === editingSessionId);

  const handleAddGym = () => {
    const gymCount = daySessions.filter((s) => s.type === "gym").length + 1;
    const newId = addSession(selectedDate, "gym", `Siłownia #${gymCount}`);
    setEditingSessionId(newId);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Calendar
          onDayPress={(day) => setSelectedDate(day.dateString)}
          markedDates={markedDates}
          theme={{
            calendarBackground: "#18181B",
            dayTextColor: "#FFFFFF",
            monthTextColor: "#FFFFFF",
            arrowColor: "#22C55E",
            todayTextColor: "#22C55E",
            textDisabledColor: "#52525B",
          }}
          style={styles.calendar}
        />

        <View style={styles.detailsCard}>
          <View style={styles.headerRow}>
            <Text style={styles.dateTitle}>Plan na: {selectedDate}</Text>
            {daySessions.length > 0 && (
              <TouchableOpacity
                style={styles.sideBtn}
                onPress={() => setSide(side === "front" ? "back" : "front")}
              >
                <Text style={styles.sideText}>
                  {side === "front" ? "Pokaż tył" : "Pokaż przód"}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {daySessions.length > 0 && (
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
          )}

          {daySessions.length === 0 ? (
            <Text style={styles.emptyText}>Brak zaplanowanych treningów.</Text>
          ) : (
            daySessions.map((session) => (
              <View key={session.id} style={styles.sessionBox}>
                <View style={styles.sessionHeader}>
                  <Text style={styles.sessionTitle}>{session.title}</Text>
                  <View style={styles.sessionActions}>
                    {session.type === "gym" && (
                      <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() => setEditingSessionId(session.id)}
                      >
                        <Text style={styles.editBtnText}>+ Ćwiczenia</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => removeSession(selectedDate, session.id)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color="#EF4444"
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {session.type === "gym" ? (
                  session.entries.length === 0 ? (
                    <Text style={styles.subText}>Brak wybranych ćwiczeń</Text>
                  ) : (
                    session.entries.map((entry) => {
                      const ex = allExercises.find(
                        (e) => e.id === entry.exerciseId,
                      );
                      return (
                        <Text key={entry.exerciseId} style={styles.exItem}>
                          • {ex?.name}
                        </Text>
                      );
                    })
                  )
                ) : (
                  <Text style={styles.subText}>
                    Aktywność cardio {session.completed ? "• Zaliczone" : ""}
                  </Text>
                )}
              </View>
            ))
          )}

          <View style={styles.addRow}>
            <TouchableOpacity style={styles.planBtn} onPress={handleAddGym}>
              <Ionicons name="barbell-outline" size={18} color="#09090B" />
              <Text style={styles.planBtnText}>+ Siłownia</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.planBtn, styles.cardioBtn]}
              onPress={() => setCardioModalVisible(true)}
            >
              <Ionicons name="bicycle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.cardioBtnText}>+ Rower / Basen</Text>
            </TouchableOpacity>
          </View>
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
                      toggleExerciseInSession(
                        selectedDate,
                        editingSessionId,
                        newId,
                      );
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
                            selectedDate,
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

      {/* Modal wyboru aktywności cardio */}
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
                  addSession(selectedDate, "cardio", act.name, act.id);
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  content: { padding: 16, paddingBottom: 40 },
  calendar: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 16,
  },
  detailsCard: {
    backgroundColor: "#18181B",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dateTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  sideBtn: {
    backgroundColor: "#27272A",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  sideText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  bodyWrapper: { alignItems: "center", marginVertical: 8 },
  emptyText: { color: "#71717A", fontSize: 14, marginBottom: 12 },
  sessionBox: {
    backgroundColor: "#121212",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  sessionTitle: { color: "#22C55E", fontSize: 15, fontWeight: "bold" },
  sessionActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  editBtn: {
    backgroundColor: "#27272A",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  editBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  exItem: { color: "#E4E4E7", fontSize: 14, marginTop: 4 },
  subText: { color: "#A1A1AA", fontSize: 13 },
  addRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  planBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#22C55E",
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  planBtnText: { color: "#09090B", fontWeight: "bold", fontSize: 14 },
  cardioBtn: { backgroundColor: "#27272A" },
  cardioBtnText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 14 },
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
