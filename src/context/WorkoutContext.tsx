import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { Slug } from "react-native-body-highlighter";
import { CARDIO_ACTIVITIES, Exercise, EXERCISES } from "../constants/exercises";

const STORAGE_KEY = "@trainbetter_workouts_v3";
const CUSTOM_EXERCISES_KEY = "@trainbetter_custom_exercises_v1";
const WEEKLY_TEMPLATE_KEY = "@trainbetter_weekly_template_v1";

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

export type TemplateSession = {
  id: string;
  title: string;
  type: "gym" | "cardio";
  exerciseIds: string[];
  cardioActivityId?: string;
};

// 0 = Niedziela, 1 = Poniedziałek, ..., 6 = Sobota
export type WeeklyTemplate = Record<number, TemplateSession[]>;

export type PersonalBest = {
  exerciseId: string;
  weight: number;
  reps: string;
  date: string;
};

type WorkoutContextType = {
  workouts: WorkoutsByDate;
  weeklyTemplate: WeeklyTemplate;
  getSessionsForDate: (date: string) => WorkoutSession[];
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
  addTemplateSession: (
    dayOfWeek: number,
    type: "gym" | "cardio",
    title: string,
    cardioActivityId?: string,
  ) => string;
  removeTemplateSession: (dayOfWeek: number, sessionId: string) => void;
  toggleExerciseInTemplate: (
    dayOfWeek: number,
    sessionId: string,
    exerciseId: string,
  ) => void;
  getPersonalBests: () => PersonalBest[];
  getLastPerformance: (
    exerciseId: string,
    beforeDate: string,
  ) => { date: string; sets: WorkoutSet[] } | null;
  getStreak: () => { count: number; isTodayDone: boolean };
  allExercises: Exercise[];
  addCustomExercise: (
    name: string,
    category: string,
    muscles: Slug[],
  ) => string;
  updateCustomExercise: (id: string, name: string, muscles: Slug[]) => void;
  deleteCustomExercise: (id: string) => void;
  getMusclesForIds: (exerciseIds: string[], cardioIds?: string[]) => Slug[];
};

const WorkoutContext = createContext<WorkoutContextType>({
  workouts: {},
  weeklyTemplate: {},
  getSessionsForDate: () => [],
  addSession: () => "",
  removeSession: () => {},
  toggleExerciseInSession: () => {},
  addSet: () => {},
  updateSet: () => {},
  toggleSetCompleted: () => {},
  updateCardioSession: () => {},
  addTemplateSession: () => "",
  removeTemplateSession: () => {},
  toggleExerciseInTemplate: () => {},
  getPersonalBests: () => [],
  getLastPerformance: () => null,
  getStreak: () => ({ count: 0, isTodayDone: false }),
  allExercises: EXERCISES,
  addCustomExercise: () => "",
  updateCustomExercise: () => {},
  deleteCustomExercise: () => {},
  getMusclesForIds: () => [],
});

const getTodayKey = () => new Date().toISOString().split("T")[0];

const getDayOfWeekFromDate = (dateStr: string) => {
  return new Date(`${dateStr}T12:00:00`).getDay();
};

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workouts, setWorkouts] = useState<WorkoutsByDate>({});
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);
  const [weeklyTemplate, setWeeklyTemplate] = useState<WeeklyTemplate>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setWorkouts(JSON.parse(saved));
    });
    AsyncStorage.getItem(CUSTOM_EXERCISES_KEY).then((saved) => {
      if (saved) setCustomExercises(JSON.parse(saved));
    });
    AsyncStorage.getItem(WEEKLY_TEMPLATE_KEY).then((saved) => {
      if (saved) setWeeklyTemplate(JSON.parse(saved));
    });
  }, []);

  const saveWorkouts = (next: WorkoutsByDate) => {
    setWorkouts(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const saveTemplate = (next: WeeklyTemplate) => {
    setWeeklyTemplate(next);
    AsyncStorage.setItem(WEEKLY_TEMPLATE_KEY, JSON.stringify(next));
  };

  const allExercises = [...EXERCISES, ...customExercises];

  const addCustomExercise = (
    name: string,
    category: string,
    muscles: Slug[],
  ) => {
    const id = `custom-${Date.now()}`;
    const newEx: Exercise = { id, name: name.trim(), category, muscles };
    const next = [...customExercises, newEx];
    setCustomExercises(next);
    AsyncStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(next));
    return id;
  };

  const updateCustomExercise = (id: string, name: string, muscles: Slug[]) => {
    const next = customExercises.map((ex) =>
      ex.id === id ? { ...ex, name: name.trim(), muscles } : ex,
    );
    setCustomExercises(next);
    AsyncStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(next));
  };

  const deleteCustomExercise = (id: string) => {
    const next = customExercises.filter((ex) => ex.id !== id);
    setCustomExercises(next);
    AsyncStorage.setItem(CUSTOM_EXERCISES_KEY, JSON.stringify(next));
  };

  const getMusclesForIds = (
    exerciseIds: string[],
    cardioIds: string[] = [],
  ): Slug[] => {
    const muscleSet = new Set<Slug>();
    exerciseIds.forEach((id) => {
      allExercises
        .find((e) => e.id === id)
        ?.muscles.forEach((m) => muscleSet.add(m));
    });
    cardioIds.forEach((id) => {
      CARDIO_ACTIVITIES.find((c) => c.id === id)?.muscles.forEach((m) =>
        muscleSet.add(m),
      );
    });
    return Array.from(muscleSet);
  };

  const getSessionsForDate = (date: string): WorkoutSession[] => {
    if (workouts[date] !== undefined) {
      return workouts[date];
    }
    if (date < getTodayKey()) {
      return [];
    }
    const dayOfWeek = getDayOfWeekFromDate(date);
    const tplSessions = weeklyTemplate[dayOfWeek] || [];
    return tplSessions.map((tpl) => ({
      id: `tpl-${tpl.id}`,
      title: tpl.title,
      type: tpl.type,
      cardioActivityId: tpl.cardioActivityId,
      duration: "",
      distance: "",
      completed: false,
      entries: tpl.exerciseIds.map((exId) => ({
        exerciseId: exId,
        sets: Array.from({ length: 3 }, (_, i) => ({
          id: `tpl-${tpl.id}-${exId}-${i}`,
          weight: "",
          reps: "10",
          completed: false,
        })),
      })),
    }));
  };

  const getBaseSessions = (date: string) => getSessionsForDate(date);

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
    const current = getBaseSessions(date);
    saveWorkouts({ ...workouts, [date]: [...current, newSession] });
    return id;
  };

  const removeSession = (date: string, sessionId: string) => {
    const current = getBaseSessions(date);
    const updated = current.filter((s) => s.id !== sessionId);
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const toggleExerciseInSession = (
    date: string,
    sessionId: string,
    exerciseId: string,
  ) => {
    const current = getBaseSessions(date);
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
    const current = getBaseSessions(date);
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
    const current = getBaseSessions(date);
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
    const current = getBaseSessions(date);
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
    const current = getBaseSessions(date);
    const updated = current.map((session) =>
      session.id === sessionId ? { ...session, [field]: value } : session,
    );
    saveWorkouts({ ...workouts, [date]: updated });
  };

  const addTemplateSession = (
    dayOfWeek: number,
    type: "gym" | "cardio",
    title: string,
    cardioActivityId?: string,
  ) => {
    const id = `ts-${Date.now()}`;
    const newTpl: TemplateSession = {
      id,
      title,
      type,
      exerciseIds: [],
      cardioActivityId,
    };
    const current = weeklyTemplate[dayOfWeek] || [];
    saveTemplate({ ...weeklyTemplate, [dayOfWeek]: [...current, newTpl] });
    return id;
  };

  const removeTemplateSession = (dayOfWeek: number, sessionId: string) => {
    const current = weeklyTemplate[dayOfWeek] || [];
    const updated = current.filter((s) => s.id !== sessionId);
    const next = { ...weeklyTemplate, [dayOfWeek]: updated };
    if (updated.length === 0) delete next[dayOfWeek];
    saveTemplate(next);
  };

  const toggleExerciseInTemplate = (
    dayOfWeek: number,
    sessionId: string,
    exerciseId: string,
  ) => {
    const current = weeklyTemplate[dayOfWeek] || [];
    const updated = current.map((s) => {
      if (s.id !== sessionId) return s;
      const exists = s.exerciseIds.includes(exerciseId);
      return {
        ...s,
        exerciseIds: exists
          ? s.exerciseIds.filter((id) => id !== exerciseId)
          : [...s.exerciseIds, exerciseId],
      };
    });
    saveTemplate({ ...weeklyTemplate, [dayOfWeek]: updated });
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

  const getLastPerformance = (exerciseId: string, beforeDate: string) => {
    const pastDates = Object.keys(workouts)
      .filter((d) => d < beforeDate)
      .sort((a, b) => b.localeCompare(a));

    for (const date of pastDates) {
      const sessions = workouts[date] || [];
      for (const session of sessions) {
        if (session.type !== "gym") continue;
        const entry = session.entries.find((e) => e.exerciseId === exerciseId);
        if (!entry) continue;
        const completedSets = entry.sets.filter((s) => s.completed);
        if (completedSets.length > 0) {
          return { date, sets: completedSets };
        }
      }
    }
    return null;
  };

  // Streak uwzględniający Rest Daye z planu tygodnia (lub 1 dzień przerwy, gdy plan jest pusty)
  const getStreak = () => {
    const isDateCompleted = (dateStr: string) => {
      const sessions = workouts[dateStr] || [];
      return sessions.some(
        (s) =>
          (s.type === "gym" &&
            s.entries.some((e) => e.sets.some((set) => set.completed))) ||
          (s.type === "cardio" && s.completed),
      );
    };

    const formatDate = (d: Date) => d.toISOString().split("T")[0];
    const hasWeeklyPlan = Object.values(weeklyTemplate).some(
      (list) => list && list.length > 0,
    );

    const today = new Date();
    const todayStr = formatDate(today);
    const isTodayDone = isDateCompleted(todayStr);

    const cursor = new Date(today);
    let count = 0;

    if (isTodayDone) {
      count = 1;
    }
    cursor.setDate(cursor.getDate() - 1);

    let missedInARow = 0;

    for (let i = 0; i < 365; i++) {
      const dateStr = formatDate(cursor);
      if (isDateCompleted(dateStr)) {
        count += 1;
        missedInARow = 0;
      } else if (hasWeeklyPlan) {
        const isRestDay = (weeklyTemplate[cursor.getDay()] || []).length === 0;
        if (!isRestDay) {
          break;
        }
      } else {
        missedInARow += 1;
        if (missedInARow > 1) {
          break;
        }
      }
      cursor.setDate(cursor.getDate() - 1);
    }

    return { count, isTodayDone };
  };

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        weeklyTemplate,
        getSessionsForDate,
        addSession,
        removeSession,
        toggleExerciseInSession,
        addSet,
        updateSet,
        toggleSetCompleted,
        updateCardioSession,
        addTemplateSession,
        removeTemplateSession,
        toggleExerciseInTemplate,
        getPersonalBests,
        getLastPerformance,
        getStreak,
        allExercises,
        addCustomExercise,
        updateCustomExercise,
        deleteCustomExercise,
        getMusclesForIds,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export const useWorkouts = () => useContext(WorkoutContext);
