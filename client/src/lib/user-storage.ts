/*
  Client-side storage layer — all data lives in localStorage, keyed per user.
  Provides the same CRUD semantics as the original server MemStorage.
*/

export interface MealItem {
  name: string;
  grams: number;
  confidence: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bbox?: { x: number; y: number; w: number; h: number };
}

export interface Meal {
  id: number;
  name: string;
  date: string;
  time: string;
  mealType: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  imageData: string | null;
  source: string;
  items: MealItem[] | null;
  avgConfidence: number | null;
}

export interface Goal {
  id: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Weight {
  id: number;
  date: string;
  value: number;
}

export interface Habit {
  id: number;
  date: string;
  waterGlasses: number;
  sleepHours: number | null;
  mood: string | null;
}

export interface Activity {
  id: number;
  date: string;
  time: string;
  name: string;
  type: "exercise" | "meal" | "snack";
  duration?: string;
  calories?: number;
  icon?: string;
}

interface UserData {
  meals: Meal[];
  goals: Goal;
  weights: Weight[];
  habits: Habit[];
  activities: Activity[];
  nextMealId: number;
  nextWeightId: number;
  nextHabitId: number;
  nextActivityId: number;
}

function getDataKey(username: string) {
  return `nutriscan_data_${username}`;
}

function getData(username: string): UserData {
  try {
    const raw = localStorage.getItem(getDataKey(username));
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    meals: [],
    goals: { id: 1, calories: 2100, protein: 130, carbs: 210, fat: 70 },
    weights: [],
    habits: [],
    activities: [],
    nextMealId: 1,
    nextWeightId: 1,
    nextHabitId: 1,
    nextActivityId: 1,
  };
}

function saveData(username: string, data: UserData) {
  localStorage.setItem(getDataKey(username), JSON.stringify(data));
}

// ── Meals ──────────────────────────────────────────────

export function getMealsByDate(username: string, date: string): Meal[] {
  return getData(username).meals
    .filter((m) => m.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function getAllMeals(username: string): Meal[] {
  return getData(username).meals.sort(
    (a, b) => (a.date + a.time).localeCompare(b.date + b.time)
  );
}

export function createMeal(username: string, meal: Omit<Meal, "id">): Meal {
  const data = getData(username);
  const id = data.nextMealId++;
  const newMeal = { ...meal, id } as Meal;
  data.meals.push(newMeal);
  saveData(username, data);
  return newMeal;
}

export function deleteMeal(username: string, id: number) {
  const data = getData(username);
  data.meals = data.meals.filter((m) => m.id !== id);
  saveData(username, data);
}

// ── Goals ──────────────────────────────────────────────

export function getGoals(username: string): Goal {
  return getData(username).goals;
}

export function setGoals(username: string, goals: Omit<Goal, "id">): Goal {
  const data = getData(username);
  data.goals = { ...goals, id: 1 };
  saveData(username, data);
  return data.goals;
}

// ── Weights ────────────────────────────────────────────

export function getAllWeights(username: string): Weight[] {
  return getData(username).weights.sort((a, b) => a.date.localeCompare(b.date));
}

export function addWeight(username: string, w: Omit<Weight, "id">): Weight {
  const data = getData(username);
  const id = data.nextWeightId++;
  const newW = { ...w, id } as Weight;
  data.weights.push(newW);
  saveData(username, data);
  return newW;
}

// ── Habits ─────────────────────────────────────────────

export function getAllHabits(username: string): Habit[] {
  return getData(username).habits.sort((a, b) => a.date.localeCompare(b.date));
}

export function getHabitByDate(username: string, date: string): Habit | undefined {
  return getData(username).habits.find((h) => h.date === date);
}

export function upsertHabit(username: string, h: Omit<Habit, "id">): Habit {
  const data = getData(username);
  const idx = data.habits.findIndex((x) => x.date === h.date);
  if (idx >= 0) {
    data.habits[idx] = { ...data.habits[idx], ...h };
    saveData(username, data);
    return data.habits[idx];
  }
  const id = data.nextHabitId++;
  const newH = { ...h, id } as Habit;
  data.habits.push(newH);
  saveData(username, data);
  return newH;
}

// ── Activities ─────────────────────────────────────────

export function getActivitiesByDate(username: string, date: string): Activity[] {
  return getData(username).activities
    .filter((a) => a.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
}

export function getAllActivities(username: string): Activity[] {
  return getData(username).activities.sort(
    (a, b) => (a.date + a.time).localeCompare(b.date + b.time)
  );
}

export function createActivity(username: string, activity: Omit<Activity, "id">): Activity {
  const data = getData(username);
  const id = data.nextActivityId++;
  const newA = { ...activity, id } as Activity;
  data.activities.push(newA);
  saveData(username, data);
  return newA;
}

export function deleteActivity(username: string, id: number) {
  const data = getData(username);
  data.activities = data.activities.filter((a) => a.id !== id);
  saveData(username, data);
}
