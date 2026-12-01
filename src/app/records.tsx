import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { EXERCISES } from "../constants/exercises";
import { useWorkouts } from "../context/WorkoutContext";

export default function RecordsScreen() {
  const { getPersonalBests } = useWorkouts();
  const records = getPersonalBests();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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
          const ex = EXERCISES.find((e) => e.id === pb.exerciseId);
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  content: { padding: 16, paddingBottom: 40 },
  header: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  sub: { color: "#A1A1AA", fontSize: 13, marginTop: 4, marginBottom: 20 },
  emptyBox: {
    alignItems: "center",
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    color: "#71717A",
    textAlign: "center",
    marginTop: 12,
    fontSize: 14,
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
});
