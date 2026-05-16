import type {
  Food, InsertFood, Meal, InsertMeal, Goal, InsertGoal,
  Weight, InsertWeight, Habit, InsertHabit, MealItem,
} from "@shared/schema";

export interface IStorage {
  getAllFoods(): Promise<Food[]>;
  getFoodById(id: number): Promise<Food | undefined>;
  createFood(food: InsertFood): Promise<Food>;

  getMealsByDate(date: string): Promise<Meal[]>;
  getAllMeals(): Promise<Meal[]>;
  createMeal(meal: InsertMeal): Promise<Meal>;
  deleteMeal(id: number): Promise<void>;

  getGoals(): Promise<Goal | undefined>;
  setGoals(goal: InsertGoal): Promise<Goal>;

  getAllWeights(): Promise<Weight[]>;
  addWeight(w: InsertWeight): Promise<Weight>;

  getHabitByDate(date: string): Promise<Habit | undefined>;
  getAllHabits(): Promise<Habit[]>;
  upsertHabit(h: InsertHabit): Promise<Habit>;
}

export class MemStorage implements IStorage {
  private foods: Map<number, Food> = new Map();
  private meals: Map<number, Meal> = new Map();
  private weights: Map<number, Weight> = new Map();
  private habits: Map<number, Habit> = new Map();
  private goalData: Goal | undefined;
  private nextFoodId = 1;
  private nextMealId = 1;
  private nextWeightId = 1;
  private nextHabitId = 1;

  constructor() {
    this.seedFoods();
    this.seedMealsAndTracking();
    this.goalData = { id: 1, calories: 2100, protein: 130, carbs: 210, fat: 70 };
  }

  private seedFoods() {
    const presets: Omit<Food, "id">[] = [
      { name: "Chicken Breast (Grilled)", category: "Protein", servingSize: "100g", calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
      { name: "Brown Rice (Cooked)", category: "Grains", servingSize: "1 cup (195g)", calories: 216, protein: 5, carbs: 45, fat: 1.8, fiber: 3.5 },
      { name: "Salmon Fillet", category: "Protein", servingSize: "100g", calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0 },
      { name: "Broccoli (Steamed)", category: "Vegetables", servingSize: "1 cup (156g)", calories: 55, protein: 3.7, carbs: 11, fat: 0.6, fiber: 5.1 },
      { name: "Sweet Potato (Baked)", category: "Vegetables", servingSize: "1 medium (114g)", calories: 103, protein: 2.3, carbs: 24, fat: 0.1, fiber: 3.8 },
      { name: "Greek Yogurt (Plain)", category: "Dairy", servingSize: "1 cup (245g)", calories: 100, protein: 17, carbs: 6, fat: 0.7, fiber: 0 },
      { name: "Almonds", category: "Snacks", servingSize: "1 oz (28g)", calories: 164, protein: 6, carbs: 6, fat: 14, fiber: 3.5 },
      { name: "Banana", category: "Fruits", servingSize: "1 medium (118g)", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1 },
      { name: "Egg (Whole, Boiled)", category: "Protein", servingSize: "1 large (50g)", calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0 },
      { name: "Avocado", category: "Fruits", servingSize: "1/2 medium (68g)", calories: 114, protein: 1.3, carbs: 6, fat: 10.5, fiber: 4.6 },
      { name: "Oatmeal (Cooked)", category: "Grains", servingSize: "1 cup (234g)", calories: 154, protein: 5.4, carbs: 27, fat: 2.6, fiber: 4 },
      { name: "Whole Wheat Bread", category: "Grains", servingSize: "1 slice (30g)", calories: 81, protein: 4, carbs: 14, fat: 1.1, fiber: 1.9 },
      { name: "Olive Oil", category: "Fats & Oils", servingSize: "1 tbsp (14g)", calories: 119, protein: 0, carbs: 0, fat: 14, fiber: 0 },
      { name: "Cottage Cheese (1%)", category: "Dairy", servingSize: "1 cup (226g)", calories: 163, protein: 28, carbs: 6.2, fat: 2.3, fiber: 0 },
      { name: "Quinoa (Cooked)", category: "Grains", servingSize: "1 cup (185g)", calories: 222, protein: 8.1, carbs: 39, fat: 3.6, fiber: 5.2 },
      { name: "Tofu (Firm)", category: "Protein", servingSize: "100g", calories: 144, protein: 17, carbs: 3, fat: 8.7, fiber: 2.3 },
      { name: "Spinach (Raw)", category: "Vegetables", servingSize: "1 cup (30g)", calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1, fiber: 0.7 },
      { name: "Peanut Butter", category: "Fats & Oils", servingSize: "2 tbsp (32g)", calories: 188, protein: 8, carbs: 6, fat: 16, fiber: 1.6 },
      { name: "Apple", category: "Fruits", servingSize: "1 medium (182g)", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4 },
      { name: "White Rice (Cooked)", category: "Grains", servingSize: "1 cup (186g)", calories: 206, protein: 4.3, carbs: 45, fat: 0.4, fiber: 0.6 },
      { name: "Lentils (Cooked)", category: "Protein", servingSize: "1 cup (198g)", calories: 230, protein: 18, carbs: 40, fat: 0.8, fiber: 15.6 },
      { name: "Turkey Breast (Deli)", category: "Protein", servingSize: "2 oz (56g)", calories: 62, protein: 12, carbs: 1, fat: 1, fiber: 0 },
      { name: "Blueberries", category: "Fruits", servingSize: "1 cup (148g)", calories: 85, protein: 1.1, carbs: 21, fat: 0.5, fiber: 3.6 },
      { name: "Cheddar Cheese", category: "Dairy", servingSize: "1 oz (28g)", calories: 113, protein: 7, carbs: 0.4, fat: 9.3, fiber: 0 },
      { name: "Mixed Greens Salad", category: "Vegetables", servingSize: "2 cups (85g)", calories: 18, protein: 1.5, carbs: 3.5, fat: 0.2, fiber: 1.8 },
      { name: "Protein Shake (Whey)", category: "Beverages", servingSize: "1 scoop (30g)", calories: 120, protein: 24, carbs: 3, fat: 1, fiber: 0 },
      { name: "Pasta (Cooked)", category: "Grains", servingSize: "1 cup (140g)", calories: 220, protein: 8.1, carbs: 43, fat: 1.3, fiber: 2.5 },
      { name: "Ground Beef (90% lean)", category: "Protein", servingSize: "100g", calories: 176, protein: 20, carbs: 0, fat: 10, fiber: 0 },
    ];
    for (const food of presets) {
      const id = this.nextFoodId++;
      this.foods.set(id, { ...food, id });
    }
  }

  private seedMealsAndTracking() {
    const today = new Date();

    // Seed sample meals for past 10 days + partial today
    // Also seed daysAgo=-1 (tomorrow UTC) so timezone drift doesn't hide today's partial data
    for (let daysAgo = 10; daysAgo >= -1; daysAgo--) {
      const d = new Date(today);
      d.setDate(d.getDate() - daysAgo);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

      // Weight log
      const baseWeight = 68.5 - daysAgo * 0.12;
      const noise = (Math.random() - 0.5) * 0.6;
      this.weights.set(this.nextWeightId, { id: this.nextWeightId, date: dateStr, value: +(baseWeight + noise).toFixed(1) });
      this.nextWeightId++;

      // Habits log
      this.habits.set(this.nextHabitId, {
        id: this.nextHabitId,
        date: dateStr,
        waterGlasses: Math.floor(4 + Math.random() * 5),
        sleepHours: +(6 + Math.random() * 2.5).toFixed(1),
        mood: ["great", "good", "ok"][Math.floor(Math.random() * 3)],
      });
      this.nextHabitId++;

      if (daysAgo <= 0) {
        // Today: breakfast + lunch only (so remaining calories show)
        this.addMealSample(dateStr, "08:12", "breakfast", "Oatmeal Bowl", [
          { name: "Oatmeal", grams: 234, confidence: 0.94, calories: 154, protein: 5.4, carbs: 27, fat: 2.6 },
          { name: "Banana", grams: 118, confidence: 0.91, calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
          { name: "Almond Butter", grams: 16, confidence: 0.82, calories: 98, protein: 3.4, carbs: 3, fat: 9 },
        ]);
        this.addMealSample(dateStr, "12:45", "lunch", "Chicken & Rice Bowl", [
          { name: "Grilled Chicken Breast", grams: 185, confidence: 0.92, calories: 305, protein: 57, carbs: 0, fat: 6.7 },
          { name: "Brown Rice", grams: 150, confidence: 0.85, calories: 166, protein: 3.9, carbs: 34.6, fat: 1.4 },
          { name: "Steamed Broccoli", grams: 100, confidence: 0.88, calories: 35, protein: 2.4, carbs: 7, fat: 0.4 },
          { name: "Teriyaki Sauce", grams: 20, confidence: 0.71, calories: 32, protein: 1, carbs: 6.5, fat: 0.1 },
        ]);
      } else {
        // Past days: realistic variation
        const baseCal = 1850 + (Math.random() - 0.5) * 500;
        const protRatio = 0.26 + Math.random() * 0.08;
        const carbRatio = 0.42 + Math.random() * 0.08;
        const fatRatio = 1 - protRatio - carbRatio;

        this.addSyntheticMeal(dateStr, "08:15", "breakfast", "Greek Yogurt & Berries", baseCal * 0.22, protRatio, carbRatio, fatRatio);
        this.addSyntheticMeal(dateStr, "12:40", "lunch", "Salmon Quinoa Bowl", baseCal * 0.33, protRatio, carbRatio, fatRatio);
        this.addSyntheticMeal(dateStr, "19:10", "dinner", "Chicken Stir-Fry", baseCal * 0.38, protRatio, carbRatio, fatRatio);
        if (Math.random() > 0.35) {
          this.addSyntheticMeal(dateStr, "15:30", "snack", "Almonds & Apple", baseCal * 0.07, 0.15, 0.45, 0.40);
        }
      }
    }
  }

  private addMealSample(date: string, time: string, mealType: string, name: string, items: Omit<MealItem, "confidence">[] & { confidence: number }[] | any[]) {
    const totals = items.reduce(
      (a: any, it: any) => ({
        calories: a.calories + it.calories,
        protein: a.protein + it.protein,
        carbs: a.carbs + it.carbs,
        fat: a.fat + it.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    const avgConfidence = items.reduce((s: number, i: any) => s + i.confidence, 0) / items.length;
    const id = this.nextMealId++;
    this.meals.set(id, {
      id, name, date, time, mealType,
      calories: Math.round(totals.calories),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      fiber: null, imageData: null, source: "ai",
      items: items as MealItem[],
      avgConfidence,
    });
  }

  private addSyntheticMeal(date: string, time: string, mealType: string, name: string, cal: number, p: number, c: number, f: number) {
    const id = this.nextMealId++;
    this.meals.set(id, {
      id, name, date, time, mealType,
      calories: Math.round(cal),
      protein: Math.round((cal * p) / 4),
      carbs: Math.round((cal * c) / 4),
      fat: Math.round((cal * f) / 9),
      fiber: null, imageData: null, source: "manual",
      items: null, avgConfidence: null,
    });
  }

  async getAllFoods() { return Array.from(this.foods.values()).sort((a, b) => a.name.localeCompare(b.name)); }
  async getFoodById(id: number) { return this.foods.get(id); }
  async createFood(food: InsertFood) { const id = this.nextFoodId++; const n: Food = { ...food, id }; this.foods.set(id, n); return n; }
  async getMealsByDate(date: string) {
    return Array.from(this.meals.values())
      .filter((m) => m.date === date)
      .sort((a, b) => a.time.localeCompare(b.time));
  }
  async getAllMeals() { return Array.from(this.meals.values()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); }
  async createMeal(meal: InsertMeal) { const id = this.nextMealId++; const n: Meal = { ...meal, id }; this.meals.set(id, n); return n; }
  async deleteMeal(id: number) { this.meals.delete(id); }
  async getGoals() { return this.goalData; }
  async setGoals(goal: InsertGoal) { this.goalData = { ...goal, id: 1 }; return this.goalData; }
  async getAllWeights() { return Array.from(this.weights.values()).sort((a, b) => a.date.localeCompare(b.date)); }
  async addWeight(w: InsertWeight) { const id = this.nextWeightId++; const n: Weight = { ...w, id }; this.weights.set(id, n); return n; }
  async getHabitByDate(date: string) { return Array.from(this.habits.values()).find((h) => h.date === date); }
  async getAllHabits() { return Array.from(this.habits.values()).sort((a, b) => a.date.localeCompare(b.date)); }
  async upsertHabit(h: InsertHabit) {
    const existing = Array.from(this.habits.values()).find((x) => x.date === h.date);
    if (existing) {
      const updated = { ...existing, ...h };
      this.habits.set(existing.id, updated);
      return updated;
    }
    const id = this.nextHabitId++;
    const n: Habit = { ...h, id };
    this.habits.set(id, n);
    return n;
  }
}

export const storage = new MemStorage();
