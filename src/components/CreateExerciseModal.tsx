import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { Slug } from "react-native-body-highlighter";
import { Exercise } from "../constants/exercises";

const MUSCLE_OPTIONS: { slug: Slug; label: string }[] = [
  { slug: "chest", label: "Klatka" },
  { slug: "upper-back", label: "Plecy (góra)" },
  { slug: "lower-back", label: "Lędźwia" },
  { slug: "deltoids", label: "Barki" },
  { slug: "biceps", label: "Biceps" },
  { slug: "triceps", label: "Triceps" },
  { slug: "forearm", label: "Przedramiona" },
  { slug: "abs", label: "Brzuch" },
  { slug: "quadriceps", label: "Uda (przód)" },
  { slug: "hamstring", label: "Uda (tył)" },
  { slug: "gluteal", label: "Pośladki" },
  { slug: "calves", label: "Łydki" },
];

type Props = {
  initialExercise?: Exercise | null;
  onBack: () => void;
  onSave: (name: string, muscles: Slug[]) => void;
};

export function CreateExerciseForm({ initialExercise, onBack, onSave }: Props) {
  const [name, setName] = useState(initialExercise?.name || "");
  const [selectedMuscles, setSelectedMuscles] = useState<Slug[]>(
    initialExercise?.muscles || [],
  );

  const toggleMuscle = (slug: Slug) => {
    setSelectedMuscles((prev) =>
      prev.includes(slug) ? prev.filter((m) => m !== slug) : [...prev, slug],
    );
  };

  const handleSave = () => {
    if (!name.trim() || selectedMuscles.length === 0) return;
    onSave(name.trim(), selectedMuscles);
    onBack();
  };

  return (
    <View>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backRow} onPress={onBack}>
          <Ionicons name="arrow-back" size={22} color="#22C55E" />
          <Text style={styles.title}>
            {initialExercise ? "Edytuj ćwiczenie" : "Nowe ćwiczenie"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Nazwa ćwiczenia</Text>
      <TextInput
        style={styles.input}
        placeholder="np. Rozpiętki na maszynie"
        placeholderTextColor="#71717A"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>
        Wybierz pracujące mięśnie ({selectedMuscles.length})
      </Text>
      <ScrollView style={styles.chipsScroll}>
        <View style={styles.chipsWrap}>
          {MUSCLE_OPTIONS.map((item) => {
            const active = selectedMuscles.includes(item.slug);
            return (
              <TouchableOpacity
                key={item.slug}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleMuscle(item.slug)}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.saveBtn,
          (!name.trim() || selectedMuscles.length === 0) &&
            styles.saveBtnDisabled,
        ]}
        onPress={handleSave}
        disabled={!name.trim() || selectedMuscles.length === 0}
      >
        <Text style={styles.saveBtnText}>
          {initialExercise ? "Zapisz zmiany" : "Dodaj ćwiczenie"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  label: { color: "#A1A1AA", fontSize: 13, fontWeight: "600", marginBottom: 8 },
  input: {
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 16,
  },
  chipsScroll: { maxHeight: 220, marginBottom: 16 },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    backgroundColor: "#27272A",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#3F3F46",
  },
  chipActive: { backgroundColor: "#14261B", borderColor: "#22C55E" },
  chipText: { color: "#E4E4E7", fontSize: 13, fontWeight: "600" },
  chipTextActive: { color: "#22C55E" },
  saveBtn: {
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: "#09090B", fontSize: 15, fontWeight: "bold" },
});
