# TrainBetterApp 🏋️‍♂️

A mobile fitness tracking application built with **React Native (Expo)** and **TypeScript**, designed for logging gym and cardio workouts, automating weekly training schedules, tracking progressive overload, and learning proper exercise form.

## ✨ Key Features

The app features 5 core tabs with smooth **horizontal swipe navigation**:

1. **Diet** – Dedicated space for organizing your daily nutrition plan.
2. **Calendar & Weekly Template** – Interactive calendar displaying past workout weight logs, past-day lock protection (preventing accidental additions to historical dates while allowing edits), and a **Weekly Template (Mon–Sun)** that automatically populates upcoming weeks.
3. **Today (Home)** – Main workout dashboard supporting:
   - Gym sets logging (`weight × reps`) with **previous session performance hints** for progressive overload.
   - Cardio tracking (cycling, swimming, running) with duration and distance inputs.
   - Built-in **Rest Timer**.
   - Interactive **SVG muscle body highlighter** (front/back views) showing worked muscle groups.
   - **Rest-Day-Aware Streak Counter** that preserves your streak across scheduled rest days.
4. **Goals & Personal Bests** – Automatic **Personal Best (PB)** calculation from completed sets, a dedicated **Body Weight Tracker** (weight loss & weight gain modes), and custom strength or time-based cardio goals with built-in input validation.
5. **Exercise Atlas (Learn)** – Categorized exercise library featuring muscle group highlights, step-by-step execution guides, and form tips for beginners.

Additionally, users can **create, edit, and delete custom exercises** with custom muscle group mappings.

## 🛠️ Tech Stack

- **React Native** & **Expo** (Expo Router)
- **TypeScript**
- **AsyncStorage** – Persistent local data storage
- **react-native-body-highlighter** – Interactive SVG anatomy visualization
- **react-native-calendars** – Localized calendar component
- **EAS Update** – Over-the-air cloud deployment via Expo Go

## 🚀 Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone <https://github.com/Rogachichi/TrainBetterApp>
   cd TrainBetterApp
   npm install
   ```
