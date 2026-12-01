import { Slug } from "react-native-body-highlighter";

export type Exercise = {
  id: string;
  name: string;
  category: string;
  muscles: Slug[];
};

export type CardioActivity = {
  id: string;
  name: string;
  muscles: Slug[];
};

export const EXERCISES: Exercise[] = [
  {
    id: "squat",
    name: "Przysiady ze sztangą",
    category: "Nogi",
    muscles: ["quadriceps", "gluteal", "hamstring", "lower-back"],
  },
  {
    id: "leg-press",
    name: "Wypychanie nóg na suwnicy",
    category: "Nogi",
    muscles: ["quadriceps", "gluteal"],
  },
  {
    id: "calf-raise",
    name: "Wspięcia na palce",
    category: "Nogi",
    muscles: ["calves"],
  },
  {
    id: "chest-machine",
    name: "Klatka na maszynie (Chest Press)",
    category: "Klatka",
    muscles: ["chest", "triceps", "deltoids"],
  },
  {
    id: "bench-press",
    name: "Wyciskanie sztangi na ławce",
    category: "Klatka",
    muscles: ["chest", "triceps", "deltoids"],
  },
  {
    id: "biceps-dumbbells",
    name: "Biceps wolnymi ciężarami (hantle)",
    category: "Ramiona",
    muscles: ["biceps", "forearm"],
  },
  {
    id: "triceps-pushdown",
    name: "Prostowanie na triceps (wyciąg)",
    category: "Ramiona",
    muscles: ["triceps"],
  },
  {
    id: "pull-ups",
    name: "Podciąganie / ściąganie drążka",
    category: "Plecy",
    muscles: ["upper-back", "biceps", "trapezius"],
  },
  {
    id: "deadlift",
    name: "Martwy ciąg",
    category: "Plecy",
    muscles: ["lower-back", "upper-back", "hamstring", "gluteal"],
  },
  {
    id: "shoulder-press",
    name: "Wyciskanie na barki (OHP)",
    category: "Barki",
    muscles: ["deltoids", "triceps"],
  },
  {
    id: "crunches",
    name: "Brzuszki / Plank",
    category: "Brzuch",
    muscles: ["abs"],
  },
];

export const CARDIO_ACTIVITIES: CardioActivity[] = [
  {
    id: "cycling",
    name: "Rower",
    muscles: ["quadriceps", "hamstring", "calves", "gluteal"],
  },
  {
    id: "swimming",
    name: "Basen",
    muscles: ["upper-back", "deltoids", "chest", "abs", "quadriceps"],
  },
  {
    id: "running",
    name: "Bieganie",
    muscles: ["quadriceps", "hamstring", "calves"],
  },
];

export function getMusclesFromIds(
  exerciseIds: string[],
  cardioIds: string[] = [],
): Slug[] {
  const muscleSet = new Set<Slug>();
  exerciseIds.forEach((id) => {
    EXERCISES.find((e) => e.id === id)?.muscles.forEach((m) =>
      muscleSet.add(m),
    );
  });
  cardioIds.forEach((id) => {
    CARDIO_ACTIVITIES.find((c) => c.id === id)?.muscles.forEach((m) =>
      muscleSet.add(m),
    );
  });
  return Array.from(muscleSet);
}
