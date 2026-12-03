import { Slug } from "react-native-body-highlighter";

export type Exercise = {
  id: string;
  name: string;
  category: string;
  muscles: Slug[];
  instructions?: string[];
  tips?: string;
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
    instructions: [
      "Ustaw sztangę na stojakach na wysokości środka klatki piersiowej i oprzyj ją na mięśniach czworobocznych (nie na karku).",
      "Stań na szerokość barków, palce stóp skieruj lekko na zewnątrz.",
      "Weź głęboki wdech do brzucha, napnij mięśnie core i zejdź biodrami w dół, jakbyś siadał na krześle.",
      "Wypchnij ciężar z całych stóp w górę, wydychając powietrze w końcowej fazie ruchu.",
    ],
    tips: "Pilnuj, aby kolana nie uciekały do środka, a pięty przez cały czas przylegały do podłoża.",
  },
  {
    id: "leg-press",
    name: "Wypychanie nóg na suwnicy",
    category: "Nogi",
    muscles: ["quadriceps", "gluteal"],
    instructions: [
      "Usiądź głęboko w fotelu, mocno doklejając dolny odcinek pleców i pośladki do oparcia.",
      "Ustaw stopy na platformie na szerokość barków, lekko rozchylając palce na zewnątrz.",
      "Zwolnij blokady bezpieczeństwa i powoli opuszczaj platformę, aż kolana zbliżą się do klatki.",
      "Wypchnij platformę z powrotem w górę, zatrzymując ruch tuż przed pełnym wyprostem kolan.",
    ],
    tips: "Nigdy nie blokuj kolan na sztywno w górnej pozycji i nie odrywaj pośladków od siedziska.",
  },
  {
    id: "calf-raise",
    name: "Wspięcia na palce",
    category: "Nogi",
    muscles: ["calves"],
    instructions: [
      "Ustaw przednią część stóp na krawędzi podestu lub maszyny, pięty zostaw w powietrzu.",
      "Opuść pięty jak najniżej, aby mocno rozciągnąć mięśnie łydek.",
      "Dynamicznie wespnij się na palce jak najwyżej i zatrzymaj ruch na 1 sekundę na górze.",
      "Powoli wróć do pełnego rozciągnięcia.",
    ],
    tips: "Nie odbijaj się sprężyście z dołu — krótka pauza w dolnym i górnym punkcie daje najlepsze efekty.",
  },
  {
    id: "chest-machine",
    name: "Klatka na maszynie (Chest Press)",
    category: "Klatka",
    muscles: ["chest", "triceps", "deltoids"],
    instructions: [
      "Wyreguluj wysokość siedziska tak, aby uchwyty znajdowały się na wysokości środka klatki piersiowej.",
      "Ściągnij łopatki w tył i w dół, mocno opierając plecy o poduszkę.",
      "Wypchnij uchwyty do przodu z wydechem, nie odrywając barków od oparcia.",
      "Powoli i pod kontrolą wróć do pozycji wyjściowej, aż poczujesz rozciągnięcie klatki.",
    ],
    tips: "Prowadź łokcie pod kątem ok. 45 stopni względem tułowia — nie unoś ich na wysokość barków.",
  },
  {
    id: "bench-press",
    name: "Wyciskanie sztangi na ławce",
    category: "Klatka",
    muscles: ["chest", "triceps", "deltoids"],
    instructions: [
      "Połóż się na ławce tak, aby oczy znajdowały się bezpośrednio pod sztangą. Stopy ustaw stabilnie na ziemi.",
      "Chwyć sztangę nieco szerzej niż szerokość barków, ściągnij łopatki i lekko wypchnij klatkę.",
      "Opuść sztangę pod kontrolą do dolnej części klatki piersiowej.",
      "Wypchnij sztangę w górę z wydechem, utrzymując stabilne barki na ławce.",
    ],
    tips: "Nie odbijaj sztangi od klatki piersiowej i utrzymuj nadgarstki w linii prostej z przedramionami.",
  },
  {
    id: "biceps-dumbbells",
    name: "Biceps wolnymi ciężarami (hantle)",
    category: "Ramiona",
    muscles: ["biceps", "forearm"],
    instructions: [
      "Stań prosto z hantlami w dłoniach, łokcie trzymaj blisko tułowia.",
      "Ugnij ręce w łokciach, podnosząc hantle w stronę barków (dłonie skierowane do góry).",
      "Mocno napnij biceps w górnym punkcie ruchu.",
      "Powoli opuść hantle do pełnego wyprostu rąk.",
    ],
    tips: "Nie bujaj tułowiem, aby pomóc sobie z ciężarem — jeśli musisz się kołysać, zmniejsz wagę hantli.",
  },
  {
    id: "triceps-pushdown",
    name: "Prostowanie na triceps (wyciąg)",
    category: "Ramiona",
    muscles: ["triceps"],
    instructions: [
      "Stań przodem do wyciągu górnego, chwyć drążek lub sznur i lekko pochyl tułów do przodu.",
      "Przyklej łokcie do boków ciała — mają pozostać nieruchome przez całą serię.",
      "Wyprostuj ręce w dół, mocno spinając tył ramienia (triceps) na dole.",
      "Powoli wróć przedramionami w górę do kąta ok. 90 stopni.",
    ],
    tips: "Pilnuj, aby łokcie nie uciekały do przodu ani na boki podczas prostowania.",
  },
  {
    id: "pull-ups",
    name: "Podciąganie / ściąganie drążka",
    category: "Plecy",
    muscles: ["upper-back", "biceps", "trapezius"],
    instructions: [
      "Chwyć drążek nieco szerzej niż szerokość barków. Na maszynie zablokuj uda pod wałkiem.",
      "Zacznij ruch od ściągnięcia łopatek w dół, a następnie ciągnij łokcie w stronę bioder.",
      "Przyciągnij drążek do górnej części klatki piersiowej (lub podciągnij brodę nad drążek).",
      "Powoli wróć do pełnego rozciągnięcia ramion w górze.",
    ],
    tips: "Wyobraź sobie, że ciągniesz ciężar łokciami, a nie dłońmi — wtedy lepiej poczujesz plecy zamiast samych bicepsów.",
  },
  {
    id: "deadlift",
    name: "Martwy ciąg",
    category: "Plecy",
    muscles: ["lower-back", "upper-back", "hamstring", "gluteal"],
    instructions: [
      "Podejdź do sztangi tak, aby znajdowała się nad środkiem Twoich stóp.",
      "Wypchnij biodra w tył, ugnij lekko kolana i chwyć sztangę tuż za linią nóg.",
      "Wyprostuj plecy, ściągnij łopatki, weź głęboki wdech do brzucha i podnieś ciężar, prostując jednocześnie nogi i biodra.",
      "Prowadź sztangę blisko piszczeli i ud przez cały czas trwania ruchu.",
    ],
    tips: "Absolutnie nie zaokrąglaj dolnego odcinka pleców. Jeśli plecy się garbią, zmniejsz ciężar.",
  },
  {
    id: "shoulder-press",
    name: "Wyciskanie na barki (OHP)",
    category: "Barki",
    muscles: ["deltoids", "triceps"],
    instructions: [
      "Usiądź na ławce z oparciem (lub stań stabilnie) z hantlami lub sztangą na wysokości barków.",
      "Napnij brzuch i pośladki, aby nie wyginać nadmiernie lędźwi.",
      "Wypchnij ciężar pionowo nad głowę z wydechem.",
      "Powoli opuść ciężar z powrotem do wysokości brody / obojczyków.",
    ],
    tips: "Nie odchylaj mocno głowy i tułowia w tył — trzymaj żebra lekko schowane i napięty brzuch.",
  },
  {
    id: "crunches",
    name: "Brzuszki / Plank",
    category: "Brzuch",
    muscles: ["abs"],
    instructions: [
      "W desce (Plank): oprzyj się na przedramionach i palcach stóp, tworząc jedną prostą linię od głowy do pięt.",
      "Mocno napnij brzuch oraz pośladki, lekko podwijając miednicę pod siebie.",
      "W brzuszkach: leżąc na plecach, unoś łopatki od podłogi przez zwijanie kręgosłupa, bez ciągnięcia głowy rękami.",
      "Utrzymuj równomierny oddech przez całe ćwiczenie.",
    ],
    tips: "W desce nie opuszczaj bioder w dół — gdy czujesz ból w lędźwiach, przerwij serię.",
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
