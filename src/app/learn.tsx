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
import { Exercise } from "../constants/exercises";
import { useWorkouts } from "../context/WorkoutContext";

const CATEGORIES = [
  "Wszystkie",
  "Klatka",
  "Plecy",
  "Nogi",
  "Barki",
  "Ramiona",
  "Brzuch",
  "Własne",
];

export default function LearnScreen() {
  const { allExercises } = useWorkouts();
  const [selectedCategory, setSelectedCategory] = useState("Wszystkie");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null,
  );
  const [side, setSide] = useState<"front" | "back">("front");

  const filtered =
    selectedCategory === "Wszystkie"
      ? allExercises
      : allExercises.filter((ex) => ex.category === selectedCategory);

  const bodyData: ExtendedBodyPart[] = selectedExercise
    ? selectedExercise.muscles.map((slug) => ({ slug, intensity: 2 }))
    : [];

  return (
    <View style={styles.container}>
      <View style={styles.headerBlock}>
        <Text style={styles.header}>Atlas ćwiczeń</Text>
        <Text style={styles.sub}>
          Kliknij ćwiczenie, aby zobaczyć technikę i pracujące mięśnie
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.listContent}>
        {filtered.length === 0 ? (
          <Text style={styles.emptyText}>
            Brak ćwiczeń w kategorii „{selectedCategory}”.
          </Text>
        ) : (
          filtered.map((ex) => (
            <TouchableOpacity
              key={ex.id}
              style={styles.card}
              onPress={() => {
                setSide("front");
                setSelectedExercise(ex);
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.exName}>{ex.name}</Text>
                <Text style={styles.exMeta}>
                  {ex.category} • {ex.muscles.length}{" "}
                  {ex.muscles.length === 1 ? "partia" : "partie"} mięśniowe
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#71717A" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Modal ze szczegółami ćwiczenia */}
      <Modal visible={!!selectedExercise} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.modalCategory}>
                  {selectedExercise?.category}
                </Text>
                <Text style={styles.modalTitle}>{selectedExercise?.name}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedExercise(null)}>
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Sylwetka pracujących mięśni */}
              <View style={styles.bodyCard}>
                <View style={styles.bodyHeader}>
                  <Text style={styles.sectionLabel}>Pracujące mięśnie</Text>
                  <TouchableOpacity
                    style={styles.rotateBtn}
                    onPress={() => setSide(side === "front" ? "back" : "front")}
                  >
                    <Ionicons name="sync-outline" size={14} color="#FFFFFF" />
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
                    scale={0.9}
                    colors={["#15803D", "#22C55E"]}
                    border="#3F3F46"
                  />
                </View>
              </View>

              {/* Instrukcja krok po kroku */}
              <Text style={styles.sectionTitle}>Jak wykonać krok po kroku</Text>
              {selectedExercise?.instructions &&
              selectedExercise.instructions.length > 0 ? (
                selectedExercise.instructions.map((step, idx) => (
                  <View key={idx} style={styles.stepRow}>
                    <View style={styles.stepNumBadge}>
                      <Text style={styles.stepNumText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noInstructions}>
                  To jest Twoje własne ćwiczenie — brak wbudowanej instrukcji.
                </Text>
              )}

              {/* Wskazówka / najczęstsze błędy */}
              {selectedExercise?.tips && (
                <View style={styles.tipBox}>
                  <View style={styles.tipHeader}>
                    <Ionicons
                      name="alert-circle-outline"
                      size={18}
                      color="#F97316"
                    />
                    <Text style={styles.tipTitle}>Na co uważać</Text>
                  </View>
                  <Text style={styles.tipText}>{selectedExercise.tips}</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  headerBlock: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  header: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  sub: { color: "#A1A1AA", fontSize: 13, marginTop: 4, marginBottom: 14 },
  chipsRow: { gap: 8, paddingBottom: 6 },
  chip: {
    backgroundColor: "#18181B",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  chipActive: { backgroundColor: "#22C55E", borderColor: "#22C55E" },
  chipText: { color: "#E4E4E7", fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: "#09090B", fontWeight: "bold" },
  listContent: { padding: 16, paddingTop: 8, paddingBottom: 40 },
  emptyText: { color: "#71717A", textAlign: "center", marginTop: 30 },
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
  exMeta: { color: "#A1A1AA", fontSize: 12, marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#18181B",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    maxHeight: "88%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  modalCategory: {
    color: "#22C55E",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  modalTitle: { color: "#FFFFFF", fontSize: 20, fontWeight: "bold" },
  bodyCard: {
    backgroundColor: "#121212",
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  bodyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionLabel: { color: "#A1A1AA", fontSize: 13, fontWeight: "600" },
  rotateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#27272A",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  rotateText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  bodyWrapper: { alignItems: "center", marginTop: 6 },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 12,
  },
  stepNumBadge: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: "#14261B",
    borderWidth: 1,
    borderColor: "#22C55E",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumText: { color: "#22C55E", fontSize: 12, fontWeight: "bold" },
  stepText: { color: "#E4E4E7", fontSize: 14, lineHeight: 20, flex: 1 },
  noInstructions: { color: "#71717A", fontSize: 14, marginBottom: 16 },
  tipBox: {
    backgroundColor: "#2A1810",
    borderColor: "#F97316",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
    marginBottom: 20,
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  tipTitle: { color: "#F97316", fontSize: 14, fontWeight: "bold" },
  tipText: { color: "#FED7AA", fontSize: 13, lineHeight: 19 },
});
