import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const DIET_STORAGE_KEY = "@trainbetter_diet_v1";

type Meal = {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  eaten: boolean;
};

type DietData = {
  kcalTarget: number;
  proteinTarget: number;
  meals: Meal[];
};

const DEFAULT_DIET: DietData = {
  kcalTarget: 2600,
  proteinTarget: 160,
  meals: [
    {
      id: "1",
      name: "Śniadanie: Owsianka z białkiem",
      kcal: 550,
      protein: 40,
      eaten: false,
    },
    {
      id: "2",
      name: "Obiad: Kurczak z ryżem i warzywami",
      kcal: 800,
      protein: 55,
      eaten: false,
    },
    {
      id: "3",
      name: "Kolacja: Jajecznica z pieczywem",
      kcal: 600,
      protein: 35,
      eaten: false,
    },
  ],
};

export default function DietScreen() {
  const [diet, setDiet] = useState<DietData>(DEFAULT_DIET);
  const [modalVisible, setModalVisible] = useState(false);
  const [targetModalVisible, setTargetModalVisible] = useState(false);

  // Pola nowego posiłku
  const [mealName, setMealName] = useState("");
  const [mealKcal, setMealKcal] = useState("");
  const [mealProtein, setMealProtein] = useState("");

  // Pola edycji celów
  const [editKcal, setEditKcal] = useState("");
  const [editProtein, setEditProtein] = useState("");

  useEffect(() => {
    AsyncStorage.getItem(DIET_STORAGE_KEY).then((saved) => {
      if (saved) setDiet(JSON.parse(saved));
    });
  }, []);

  const saveDiet = (next: DietData) => {
    setDiet(next);
    AsyncStorage.setItem(DIET_STORAGE_KEY, JSON.stringify(next));
  };

  const toggleMeal = (id: string) => {
    const updated = diet.meals.map((m) =>
      m.id === id ? { ...m, eaten: !m.eaten } : m,
    );
    saveDiet({ ...diet, meals: updated });
  };

  const deleteMeal = (id: string) => {
    const updated = diet.meals.filter((m) => m.id !== id);
    saveDiet({ ...diet, meals: updated });
  };

  const resetDay = () => {
    const updated = diet.meals.map((m) => ({ ...m, eaten: false }));
    saveDiet({ ...diet, meals: updated });
  };

  const handleAddMeal = () => {
    if (!mealName.trim()) return;
    const newMeal: Meal = {
      id: `${Date.now()}`,
      name: mealName.trim(),
      kcal: parseInt(mealKcal, 10) || 0,
      protein: parseInt(mealProtein, 10) || 0,
      eaten: false,
    };
    saveDiet({ ...diet, meals: [...diet.meals, newMeal] });
    setMealName("");
    setMealKcal("");
    setMealProtein("");
    setModalVisible(false);
  };

  const openTargetModal = () => {
    setEditKcal(String(diet.kcalTarget));
    setEditProtein(String(diet.proteinTarget));
    setTargetModalVisible(true);
  };

  const handleSaveTargets = () => {
    saveDiet({
      ...diet,
      kcalTarget: parseInt(editKcal, 10) || 2000,
      proteinTarget: parseInt(editProtein, 10) || 150,
    });
    setTargetModalVisible(false);
  };

  const eatenKcal = diet.meals
    .filter((m) => m.eaten)
    .reduce((sum, m) => sum + m.kcal, 0);
  const eatenProtein = diet.meals
    .filter((m) => m.eaten)
    .reduce((sum, m) => sum + m.protein, 0);

  const kcalPercent = Math.min(
    100,
    Math.round((eatenKcal / (diet.kcalTarget || 1)) * 100),
  );
  const proteinPercent = Math.min(
    100,
    Math.round((eatenProtein / (diet.proteinTarget || 1)) * 100),
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.header}>Rozpiska diety</Text>
          <TouchableOpacity style={styles.iconBtn} onPress={openTargetModal}>
            <Ionicons name="settings-outline" size={18} color="#FFFFFF" />
            <Text style={styles.iconBtnText}>Cele</Text>
          </TouchableOpacity>
        </View>

        {/* PASKI POSTĘPU KCAL I BIAŁKA */}
        <View style={styles.summaryCard}>
          <View style={styles.barHeader}>
            <Text style={styles.barLabel}>Kalorie</Text>
            <Text style={styles.barValue}>
              {eatenKcal} / {diet.kcalTarget} kcal
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${kcalPercent}%` }]} />
          </View>

          <View style={[styles.barHeader, { marginTop: 12 }]}>
            <Text style={styles.barLabel}>Białko</Text>
            <Text style={styles.barValue}>
              {eatenProtein} / {diet.proteinTarget} g
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${proteinPercent}%`, backgroundColor: "#3B82F6" },
              ]}
            />
          </View>
        </View>

        <View style={styles.listHeaderRow}>
          <Text style={styles.listTitle}>Posiłki</Text>
          <TouchableOpacity onPress={resetDay}>
            <Text style={styles.resetText}>Nowy dzień (resetuj)</Text>
          </TouchableOpacity>
        </View>

        {diet.meals.length === 0 ? (
          <Text style={styles.emptyText}>
            Brak posiłków. Dodaj pierwszy poniżej.
          </Text>
        ) : (
          diet.meals.map((meal) => (
            <TouchableOpacity
              key={meal.id}
              style={[styles.mealCard, meal.eaten && styles.mealCardEaten]}
              onPress={() => toggleMeal(meal.id)}
            >
              <Ionicons
                name={meal.eaten ? "checkmark-circle" : "ellipse-outline"}
                size={26}
                color={meal.eaten ? "#22C55E" : "#71717A"}
              />
              <View style={styles.mealInfo}>
                <Text
                  style={[styles.mealName, meal.eaten && styles.mealNameEaten]}
                >
                  {meal.name}
                </Text>
                <Text style={styles.mealMacros}>
                  {meal.kcal} kcal • {meal.protein} g białka
                </Text>
              </View>
              <TouchableOpacity onPress={() => deleteMeal(meal.id)}>
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={22} color="#09090B" />
          <Text style={styles.addBtnText}>Dodaj posiłek</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* MODAL DODAWANIA POSIŁKU */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nowy posiłek</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={26} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Nazwa (np. Koktajl białkowy)"
              placeholderTextColor="#71717A"
              value={mealName}
              onChangeText={setMealName}
            />
            <View style={styles.rowInputs}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                keyboardType="numeric"
                placeholder="Kalorie (kcal)"
                placeholderTextColor="#71717A"
                value={mealKcal}
                onChangeText={setMealKcal}
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                keyboardType="numeric"
                placeholder="Białko (g)"
                placeholderTextColor="#71717A"
                value={mealProtein}
                onChangeText={setMealProtein}
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleAddMeal}>
              <Text style={styles.saveBtnText}>Zapisz posiłek</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL EDYCJI CELÓW */}
      <Modal visible={targetModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Dzienne cele</Text>
              <TouchableOpacity onPress={() => setTargetModalVisible(false)}>
                <Ionicons name="close" size={26} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Cel kalorii (kcal)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={editKcal}
              onChangeText={setEditKcal}
            />

            <Text style={styles.inputLabel}>Cel białka (g)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={editProtein}
              onChangeText={setEditProtein}
            />

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSaveTargets}
            >
              <Text style={styles.saveBtnText}>Zapisz cele</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  content: { padding: 16, paddingBottom: 40 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  header: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  iconBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#27272A",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  iconBtnText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  summaryCard: {
    backgroundColor: "#18181B",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#27272A",
    marginBottom: 20,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  barLabel: { color: "#E4E4E7", fontWeight: "600", fontSize: 14 },
  barValue: { color: "#A1A1AA", fontSize: 13, fontWeight: "600" },
  progressTrack: {
    height: 10,
    backgroundColor: "#27272A",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#22C55E",
    borderRadius: 999,
  },
  listHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  listTitle: {
    color: "#A1A1AA",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  resetText: { color: "#22C55E", fontSize: 13, fontWeight: "600" },
  emptyText: { color: "#71717A", textAlign: "center", marginVertical: 20 },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#18181B",
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  mealCardEaten: { backgroundColor: "#14261B", borderColor: "#22C55E" },
  mealInfo: { flex: 1 },
  mealName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  mealNameEaten: { color: "#A1A1AA", textDecorationLine: "line-through" },
  mealMacros: { color: "#A1A1AA", fontSize: 12, marginTop: 2 },
  addBtn: {
    flexDirection: "row",
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  addBtnText: { color: "#09090B", fontSize: 15, fontWeight: "bold" },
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
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  inputLabel: { color: "#A1A1AA", fontSize: 13, marginBottom: 6 },
  input: {
    backgroundColor: "#27272A",
    color: "#FFFFFF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
  },
  rowInputs: { flexDirection: "row", gap: 10 },
  saveBtn: {
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: { color: "#09090B", fontWeight: "bold", fontSize: 15 },
});
