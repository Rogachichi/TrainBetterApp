import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "@trainbetter_workouts_v3";

export type WorkoutSet = {
  id: string;
  weight: string;
  reps: string;
  completed: boolean;
};

export type WorkoutEntry = {
  exerciseId: string;
  sets: WorkoutSet[];
};

export type WorkoutSession = {
  id: string;
  title: string;
  type: "gym" | "cardio";
  entries: WorkoutEntry[];
  cardioActivityId?: string;
  duration?: string;
  distance?: string;
  completed?: boolean;
};

export type WorkoutsByDate = Record<string, WorkoutSession[]>;

export type PersonalBest = {
  exerciseId: string;
  weight: number;
  reps: string;
  date: string;
};

type WorkoutContextType = {
  workouts: WorkoutsByDate;
  addSession: (
    date: string,
    type: "gym" | "cardio",
    title: string,
    cardioActivityId?: string,
  ) => string;
  removeSession: (date: string, sessionId: string) => void;
  toggleExerciseInSession: (
    date: string,
    sessionId: string,
    exerciseId: string,
  ) => void;
  addSet: (date: string, sessionId: string, exerciseId: string) => void;
  updateSet: (
    date: string,
    sessionId: string,
    exerciseId: string,
    setId: string,
    field: "weight" | "reps",
    value: string,
  ) => void;
  toggleSetCompleted: (
    date: string,
    sessionId: string,
    exerciseId: string,
    setId: string,
  ) => void;
  updateCardioSession: (
    date: string,
    sessionId: string,
    field: "duration" | "distance" | "completed",
    value: string | boolean,
  ) => void;
  getPersonalBests: () => PersonalBest[];
};

const WorkoutContext = createContext<WorkoutContextType>({
  workouts: {},
  addSession: () => "",
  removeSession: () => {},
  toggleExerciseInSession: () => {},
  addSet: () => {},
  updateSet: () => {},
  toggleSetCompleted: () => {},
  updateCardioSession: () => {},
  getPersonalBests: () => [],
});

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts] = useState<WorkoutsByDate>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setWorkouts(JSON.parse(saved));
    });
  }, []);

  const saveWorkouts = (next: WorkoutsByDate) => {
    setWorkouts(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const addSession = (
    date: string,
    type: "gym" | "cardio",
    title: string,
    cardioActivityId?: string,
  ) => {
    const id = `session-${Date.now()}`;
    const newSession: WorkoutSession = {
      id,
      title,
      type,
      entries: [],
      cardioActivityId,
      duration: "",
      distance: "",
      completed: false,
    };
    const current = workouts[date] || [];
    saveWorkouts({ ...workouts, [date]: [...current, newSession] });
    return id;
  };

  const removeSession = (date: string, sessionId: string) => {
    const current = workouts[date] || [];
    const updated = current.filter((s) => s.id !== sessionId);
    const next = { ...workouts, [date]: updated };
    if (updated.length === 0) delete next[date];
    saveWorkouts(next);
  };

  const toggleExerciseInSession = (
    date: string,
    sessionId: string,
    exerciseId: string,
  ) => {
    const current = workouts[date] || [];
    const updated = current.map((session) => {
      if (session.id !== sessionId) return session;
      const exists = session.entries.some((e) => e.exerciseId === exerciseId);
      if (exists) {
        return {
          ...session,
          entries: session.entries.filter((e) => e.exerciseId !== exerciseId),
        };
      }
      const initialSets: WorkoutSet[] = Array.from({ length: 3 }, (_, i) => ({
        id: `${Date.now()}-${i}`,
        weight: "",
        reps: "10",
        completed: false,
      }));
      return {
        ...session,
        entries: [...session.entries, { exerciseId, sets: initialSets }],
      };
    });
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const addSet = (date: string, sessionId: string, exerciseId: string) => {
    const current = workouts[date] || [];
    const updated = current.map((session) => {
      if (session.id !== sessionId) return session;
      return {
        ...session,
        entries: session.entries.map((entry) => {
          if (entry.exerciseId !== exerciseId) return entry;
          const last = entry.sets[entry.sets.length - 1];
          return {
            ...entry,
            sets: [
              ...entry.sets,
              {
                id: `${Date.now()}`,
                weight: last?.weight || "",
                reps: last?.reps || "10",
                completed: false,
              },
            ],
          };
        }),
      };
    });
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const updateSet = (
    date: string,
    sessionId: string,
    exerciseId: string,
    setId: string,
    field: "weight" | "reps",
    value: string,
  ) => {
    const current = workouts[date] || [];
    const updated = current.map((session) => {
      if (session.id !== sessionId) return session;
      return {
        ...session,
        entries: session.entries.map((entry) => {
          if (entry.exerciseId !== exerciseId) return entry;
          return {
            ...entry,
            sets: entry.sets.map((s) =>
              s.id === setId ? { ...s, [field]: value } : s,
            ),
          };
        }),
      };
    });
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const toggleSetCompleted = (
    date: string,
    sessionId: string,
    exerciseId: string,
    setId: string,
  ) => {
    const current = workouts[date] || [];
    const updated = current.map((session) => {
      if (session.id !== sessionId) return session;
      return {
        ...session,
        entries: session.entries.map((entry) => {
          if (entry.exerciseId !== exerciseId) return entry;
          return {
            ...entry,
            sets: entry.sets.map((s) =>
              s.id === setId ? { ...s, completed: !s.completed } : s,
            ),
          };
        }),
      };
    });
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const updateCardioSession = (
    date: string,
    sessionId: string,
    field: "duration" | "distance" | "completed",
    value: string | boolean,
  ) => {
    const current = workouts[date] || [];
    const updated = current.map((session) =>
      session.id === sessionId ? { ...session, [field]: value } : session,
    );
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const getPersonalBests = (): PersonalBest[] => {
    const pbMap: Record<string, PersonalBest> = {};
    Object.entries(workouts).forEach(([date, sessions]) => {
      sessions.forEach((session) => {
        if (session.type !== "gym") return;
        session.entries.forEach((entry) => {
          entry.sets.forEach((set) => {
            if (!set.completed) return;
            const weightNum = parseFloat(set.weight.replace(",", "."));
            if (isNaN(weightNum) || weightNum <= 0) return;
            const existing = pbMap[entry.exerciseId];
            if (!existing || weightNum > existing.weight) {
              pbMap[entry.exerciseId] = {
                exerciseId: entry.exerciseId,
                weight: weightNum,
                reps: set.reps || "-",
                date,
              };
            }
          });
        });
      });
    });
    return Object.values(pbMap).sort((a, b) => b.weight - a.weight);
  };

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        addSession,
        removeSession,
        toggleExerciseInSession,
        addSet,
        updateSet,
        toggleSetCompleted,
        updateCardioSession,
        getPersonalBests,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export const useWorkouts = () => useContext(WorkoutContext);
