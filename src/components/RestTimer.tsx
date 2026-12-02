import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from "react-native";

const PRESETS = [60, 90, 120];

export function RestTimer() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    if (secondsLeft <= 0) {
      setIsRunning(false);
      Vibration.vibrate([0, 400, 200, 400]); // Podwójna wibracja na koniec przerwy
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const startPreset = (sec: number) => {
    setSecondsLeft(sec);
    setIsRunning(true);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <View style={[styles.card, isRunning && styles.cardActive]}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <Ionicons
            name="timer-outline"
            size={20}
            color={isRunning ? "#22C55E" : "#A1A1AA"}
          />
          <Text style={styles.title}>Przerwa między seriami</Text>
        </View>
        <Text style={[styles.timeText, isRunning && styles.timeTextActive]}>
          {formatTime(secondsLeft)}
        </Text>
      </View>

      <View style={styles.controlsRow}>
        {PRESETS.map((sec) => (
          <TouchableOpacity
            key={sec}
            style={styles.presetBtn}
            onPress={() => startPreset(sec)}
          >
            <Text style={styles.presetText}>{sec}s</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.presetBtn}
          onPress={() => setSecondsLeft((prev) => prev + 15)}
        >
          <Text style={styles.presetText}>+15s</Text>
        </TouchableOpacity>

        {secondsLeft > 0 && (
          <>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => setIsRunning((prev) => !prev)}
            >
              <Ionicons
                name={isRunning ? "pause" : "play"}
                size={16}
                color="#09090B"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => {
                setIsRunning(false);
                setSecondsLeft(0);
              }}
            >
              <Ionicons name="refresh" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#18181B",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#27272A",
  },
  cardActive: {
    borderColor: "#22C55E",
    backgroundColor: "#14261B",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  title: { color: "#E4E4E7", fontSize: 14, fontWeight: "600" },
  timeText: {
    color: "#A1A1AA",
    fontSize: 22,
    fontWeight: "bold",
    fontVariant: ["tabular-nums"],
  },
  timeTextActive: { color: "#22C55E" },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    backgroundColor: "#27272A",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  presetText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  actionBtn: {
    backgroundColor: "#22C55E",
    width: 36,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtn: {
    backgroundColor: "#3F3F46",
    width: 36,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
