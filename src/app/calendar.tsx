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

const WEEKDAYS = [
  { key: 1, short: "Pn", full: "Poniedziałek" },
  { key: 2, short: "Wt", full: "Wtorek" },
  { key: 3, short: "Śr", full: "Środa" },
  { key: 4, short: "Cz", full: "Czwartek" },
  { key: 5, short: "Pt", full: "Piątek" },
  { key: 6, short: "So", full: "Sobota" },
  { key: 0, short: "Nd", full: "Niedziela" },
];

export default function CalendarScreen() {
  const {
    workouts,
    weeklyTemplate,
    getSessionsForDate,
    addSession,
    removeSession,
    toggleExerciseInSession,
    addTemplateSession,
    removeTemplateSession,
    toggleExerciseInTemplate,
    allExercises,
    addCustomExercise,
    updateCustomExercise,
    deleteCustomExercise,
    getMusclesForIds,
  } = useWorkouts();

  const todayKey = getTodayKey();
  const [viewMode, setViewMode] = useState<"calendar" | "template">("calendar");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [selectedWeekday, setSelectedWeekday] = useState<number>(1);
  const [side, setSide] = useState<"front" | "back">("front");
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [cardioModalVisible, setCardioModalVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  const isPastDate = selectedDate < todayKey;

  const markedDates: Record<string, any> = {};
  Object.keys(workouts).forEach((date) => {
    if (workouts[date]?.length > 0) {
      markedDates[date] = { marked: true, dotColor: "#22C55E" };
    }
  });

  const todayDate = new Date();
  for (let i = 0; i <= 60; i++) {
    const d = new Date(todayDate);
    d.setDate(todayDate.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    if (workouts[dateStr] === undefined) {
      const tpl = weeklyTemplate[d.getDay()];
      if (tpl && tpl.length > 0) {
        markedDates[dateStr] = { marked: true, dotColor: "#22C55E" };
      }
    }
  }

  markedDates[selectedDate] = {
    ...(markedDates[selectedDate] || {}),
    selected: true,
    selectedColor: "#22C55E",
    selectedTextColor: "#09090B",
  };

  const daySessions = getSessionsForDate(selectedDate);
  const dayExIds = daySessions.flatMap((s) =>
    s.entries.map((e) => e.exerciseId),
  );
  const dayCardioIds = daySessions
    .filter((s) => s.type === "cardio" && s.cardioActivityId)
    .map((s) => s.cardioActivityId!);

  const calendarBodyData: ExtendedBodyPart[] = getMusclesForIds(
    dayExIds,
    dayCardioIds,
  ).map((slug) => ({ slug, intensity: 2 }));

  const tplSessions = weeklyTemplate[selectedWeekday] || [];
  const tplExIds = tplSessions.flatMap((s) => s.exerciseIds);
  const tplCardioIds = tplSessions
    .filter((s) => s.type === "cardio" && s.cardioActivityId)
    .map((s) => s.cardioActivityId!);

  const templateBodyData: ExtendedBodyPart[] = getMusclesForIds(
    tplExIds,
    tplCardioIds,
  ).map((slug) => ({ slug, intensity: 2 }));

  const activeCalendarSession = daySessions.find(
    (s) => s.id === editingSessionId,
  );
  const activeTemplateSession = tplSessions.find(
    (s) => s.id === editingSessionId,
  );

  const handleAddGym = () => {
    if (viewMode === "template") {
      const count = tplSessions.filter((s) => s.type === "gym").length + 1;
      const newId = addTemplateSession(
        selectedWeekday,
        "gym",
        `Siłownia #${count}`,
      );
      setEditingSessionId(newId);
    } else {
      if (isPastDate) return;
      const count = daySessions.filter((s) => s.type === "gym").length + 1;
      const newId = addSession(selectedDate, "gym", `Siłownia #${count}`);
      setEditingSessionId(newId);
    }
  };

  const handleToggleExercise = (exerciseId: string) => {
    if (!editingSessionId) return;
    if (viewMode === "template") {
      toggleExerciseInTemplate(selectedWeekday, editingSessionId, exerciseId);
    } else {
      toggleExerciseInSession(selectedDate, editingSessionId, exerciseId);
    }
  };

  const isExerciseSelected = (exerciseId: string) => {
    if (viewMode === "template") {
      return activeTemplateSession?.exerciseIds.includes(exerciseId) ?? false;
    }
    return (
      activeCalendarSession?.entries.some((e) => e.exerciseId === exerciseId) ??
      false
    );
  };

  const currentWeekdayLabel =
    WEEKDAYS.find((w) => w.key === selectedWeekday)?.full || "";

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              viewMode === "calendar" && styles.segmentBtnActive,
            ]}
            onPress={() => setViewMode("calendar")}
          >
            <Text
              style={[
                styles.segmentText,
                viewMode === "calendar" && styles.segmentTextActive,
              ]}
            >
              Kalendarz
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              viewMode === "template" && styles.segmentBtnActive,
            ]}
            onPress={() => setViewMode("template")}
          >
            <Text
              style={[
                styles.segmentText,
                viewMode === "template" && styles.segmentTextActive,
              ]}
            >
              Plan tygodnia
            </Text>
          </TouchableOpacity>
        </View>

        {viewMode === "calendar" ? (
          <>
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
                <Text style={styles.dateTitle}>
                  {isPastDate ? "Historia:" : "Plan na:"} {selectedDate}
                </Text>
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
                    data={calendarBodyData}
                    gender="male"
                    side={side}
                    scale={1.0}
                    colors={["#15803D", "#22C55E"]}
                    border="#3F3F46"
                  />
                </View>
              )}

              {daySessions.length === 0 ? (
                <Text style={styles.emptyText}>
                  {isPastDate
                    ? "Brak zapisanych treningów tego dnia."
                    : "Brak zaplanowanych treningów."}
                </Text>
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
                            <Text style={styles.editBtnText}>Edytuj</Text>
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          onPress={() =>
                            removeSession(selectedDate, session.id)
                          }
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
                        <Text style={styles.subText}>
                          Brak wybranych ćwiczeń
                        </Text>
                      ) : (
                        session.entries.map((entry) => {
                          const ex = allExercises.find(
                            (e) => e.id === entry.exerciseId,
                          );
                          const doneSets = entry.sets.filter(
                            (s) => s.completed,
                          );
                          return (
                            <View key={entry.exerciseId} style={styles.exRow}>
                              <Text style={styles.exItem}>• {ex?.name}</Text>
                              {doneSets.length > 0 && (
                                <Text style={styles.setsSummary}>
                                  {doneSets
                                    .map(
                                      (s) =>
                                        `${s.weight || 0} kg × ${s.reps || 0}`,
                                    )
                                    .join("  |  ")}
                                </Text>
                              )}
                            </View>
                          );
                        })
                      )
                    ) : (
                      <Text style={styles.subText}>
                        Aktywność cardio
                        {session.duration ? ` • ${session.duration} min` : ""}
                        {session.distance ? ` • ${session.distance} km` : ""}
                        {session.completed ? " • Zaliczone" : ""}
                      </Text>
                    )}
                  </View>
                ))
              )}

              {isPastDate ? (
                <View style={styles.pastLockBox}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={16}
                    color="#71717A"
                  />
                  <Text style={styles.pastLockText}>
                    Nie można dodawać nowych treningów do dni wstecz.
                  </Text>
                </View>
              ) : (
                <View style={styles.addRow}>
                  <TouchableOpacity
                    style={styles.planBtn}
                    onPress={handleAddGym}
                  >
                    <Ionicons
                      name="barbell-outline"
                      size={18}
                      color="#09090B"
                    />
                    <Text style={styles.planBtnText}>+ Siłownia</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.planBtn, styles.cardioBtn]}
                    onPress={() => setCardioModalVisible(true)}
                  >
                    <Ionicons
                      name="bicycle-outline"
                      size={18}
                      color="#FFFFFF"
                    />
                    <Text style={styles.cardioBtnText}>+ Rower / Basen</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </>
        ) : (
          <View style={styles.detailsCard}>
            <Text style={styles.templateHint}>
              Ustaw stały rozkład tygodnia — automatycznie powtórzy się w każdy
              kolejny tydzień. Dni bez treningu działają jako Rest Day i nie
              przerywają serii.
            </Text>

            <View style={styles.weekdaysRow}>
              {WEEKDAYS.map((day) => {
                const isSelected = selectedWeekday === day.key;
                const hasPlan = (weeklyTemplate[day.key] || []).length > 0;
                return (
                  <TouchableOpacity
                    key={day.key}
                    style={[
                      styles.weekdayChip,
                      isSelected && styles.weekdayChipActive,
                    ]}
                    onPress={() => setSelectedWeekday(day.key)}
                  >
                    <Text
                      style={[
                        styles.weekdayText,
                        isSelected && styles.weekdayTextActive,
                      ]}
                    >
                      {day.short}
                    </Text>
                    {hasPlan && (
                      <View
                        style={[
                          styles.dot,
                          isSelected && { backgroundColor: "#09090B" },
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.headerRow}>
              <Text style={styles.dateTitle}>Każdy: {currentWeekdayLabel}</Text>
              {tplSessions.length > 0 && (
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

            {tplSessions.length > 0 && (
              <View style={styles.bodyWrapper}>
                <Body
                  data={templateBodyData}
                  gender="male"
                  side={side}
                  scale={1.0}
                  colors={["#15803D", "#22C55E"]}
                  border="#3F3F46"
                />
              </View>
            )}

            {tplSessions.length === 0 ? (
              <Text style={styles.emptyText}>
                Dzień wolny (Rest Day). Dodaj trening poniżej, jeśli chcesz tu
                ćwiczyć.
              </Text>
            ) : (
              tplSessions.map((session) => (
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
                        onPress={() =>
                          removeTemplateSession(selectedWeekday, session.id)
                        }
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
                    session.exerciseIds.length === 0 ? (
                      <Text style={styles.subText}>Brak wybranych ćwiczeń</Text>
                    ) : (
                      session.exerciseIds.map((exId) => {
                        const ex = allExercises.find((e) => e.id === exId);
                        return (
                          <Text key={exId} style={styles.exItem}>
                            • {ex?.name}
                          </Text>
                        );
                      })
                    )
                  ) : (
                    <Text style={styles.subText}>Stała aktywność cardio</Text>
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
        )}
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
                    handleToggleExercise(newId);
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
                    const isSelected = isExerciseSelected(ex.id);
                    const isCustom = ex.id.startsWith("custom-");
                    return (
                      <TouchableOpacity
                        key={ex.id}
                        style={[
                          styles.modalItem,
                          isSelected && styles.modalItemSelected,
                        ]}
                        onPress={() => handleToggleExercise(ex.id)}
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
                  if (viewMode === "template") {
                    addTemplateSession(
                      selectedWeekday,
                      "cardio",
                      act.name,
                      act.id,
                    );
                  } else if (!isPastDate) {
                    addSession(selectedDate, "cardio", act.name, act.id);
                  }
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
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "#18181B",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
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
  templateHint: {
    color: "#A1A1AA",
    fontSize: 13,
    marginBottom: 14,
    lineHeight: 18,
  },
  weekdaysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 16,
  },
  weekdayChip: {
    flex: 1,
    backgroundColor: "#27272A",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  weekdayChipActive: { backgroundColor: "#22C55E" },
  weekdayText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  weekdayTextActive: { color: "#09090B" },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#22C55E",
    marginTop: 4,
  },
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
  pastLockBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#121212",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  pastLockText: { color: "#71717A", fontSize: 12 },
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
  exRow: { marginTop: 6 },
  exItem: { color: "#E4E4E7", fontSize: 14, marginTop: 4 },
  setsSummary: { color: "#A1A1AA", fontSize: 12, marginLeft: 10, marginTop: 2 },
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
