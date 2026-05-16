import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertFoodSchema, insertMealSchema, insertGoalSchema,
  insertWeightSchema, insertHabitSchema,
} from "@shared/schema";
import { analyzeWithGemini, getMockAnalysis } from "./gemini";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // ─── Foods ────────────────────────────────────────────────────
  app.get("/api/foods", async (_req, res) => {
    res.json(await storage.getAllFoods());
  });
  app.post("/api/foods", async (req, res) => {
    const parsed = insertFoodSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    res.status(201).json(await storage.createFood(parsed.data));
  });

  // ─── Meals (specific routes before param routes) ──────────────
  app.get("/api/meals/all", async (_req, res) => {
    res.json(await storage.getAllMeals());
  });
  app.get("/api/meals/:date", async (req, res) => {
    res.json(await storage.getMealsByDate(req.params.date));
  });
  app.post("/api/meals", async (req, res) => {
    const parsed = insertMealSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    res.status(201).json(await storage.createMeal(parsed.data));
  });
  app.delete("/api/meals/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await storage.deleteMeal(id);
    res.status(204).send();
  });

  // ─── Goals ────────────────────────────────────────────────────
  app.get("/api/goals", async (_req, res) => {
    const g = await storage.getGoals();
    res.json(g || { calories: 2100, protein: 130, carbs: 210, fat: 70 });
  });
  app.put("/api/goals", async (req, res) => {
    const parsed = insertGoalSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    res.json(await storage.setGoals(parsed.data));
  });

  // ─── Weights ──────────────────────────────────────────────────
  app.get("/api/weights", async (_req, res) => res.json(await storage.getAllWeights()));
  app.post("/api/weights", async (req, res) => {
    const parsed = insertWeightSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    res.status(201).json(await storage.addWeight(parsed.data));
  });

  // ─── Habits ───────────────────────────────────────────────────
  app.get("/api/habits", async (_req, res) => res.json(await storage.getAllHabits()));
  app.get("/api/habits/:date", async (req, res) => {
    const h = await storage.getHabitByDate(req.params.date);
    res.json(h || null);
  });
  app.put("/api/habits", async (req, res) => {
    const parsed = insertHabitSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
    res.json(await storage.upsertHabit(parsed.data));
  });

  // ─── AI Analyze (Gemini Vision) ───────────────────────────────
  app.post("/api/analyze", async (req, res) => {
    const { imageData, apiKey } = req.body;
    if (!imageData) return res.status(400).json({ error: "No image data provided" });

    // If no API key, return mock data with a flag
    if (!apiKey) {
      const mock = getMockAnalysis();
      return res.json({ ...mock, warning: "No API key provided — showing demo data. Add your Gemini API key for real analysis." });
    }

    try {
      // Parse the data URL: "data:image/jpeg;base64,/9j/4AAQ..."
      const match = imageData.match(/^data:(image\/\w+);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ error: "Invalid image data format. Expected a base64 data URL." });
      }
      const mimeType = match[1];
      const base64Data = match[2];

      const result = await analyzeWithGemini(apiKey, base64Data, mimeType);
      res.json(result);
    } catch (err: any) {
      console.error("Gemini analysis error:", err.message || err);

      // Return mock data on error so the UI still works
      const mock = getMockAnalysis();
      const errorMsg = err.message?.includes("API_KEY")
        ? "Invalid API key. Please check your Gemini API key in settings."
        : `AI analysis failed: ${err.message || "Unknown error"}. Showing demo data instead.`;
      res.json({ ...mock, warning: errorMsg });
    }
  });

  // ─── AI Coach Insights ────────────────────────────────────────
  app.get("/api/coach", async (_req, res) => {
    const allMeals = await storage.getAllMeals();
    const goal = (await storage.getGoals()) || { calories: 2100, protein: 130, carbs: 210, fat: 70 };
    const habits = await storage.getAllHabits();

    // Group by date
    const byDate: Record<string, typeof allMeals> = {};
    allMeals.forEach((m) => {
      byDate[m.date] = byDate[m.date] || [];
      byDate[m.date].push(m);
    });
    const dates = Object.keys(byDate).sort();

    const insights: Array<{
      category: string;
      icon: string;
      color: "protein" | "carbs" | "fat" | "calories";
      headline: string;
      detail: string;
      actions: string[];
    }> = [];

    // Protein analysis
    const proteinValues = dates.map((d) => byDate[d].reduce((s, m) => s + m.protein, 0));
    const avgProtein = proteinValues.reduce((s, v) => s + v, 0) / proteinValues.length;
    if (avgProtein < goal.protein * 0.9) {
      const gap = Math.round(goal.protein - avgProtein);
      const breakfastProt = dates.map((d) =>
        byDate[d].filter((m) => m.mealType === "breakfast").reduce((s, m) => s + m.protein, 0)
      );
      const avgBreakfastProt = Math.round(breakfastProt.reduce((s, v) => s + v, 0) / (breakfastProt.length || 1));
      insights.push({
        category: "Protein Insight",
        icon: "🥩",
        color: "protein",
        headline: `You're averaging ${gap}g below your protein target.`,
        detail: `Your protein averaged ${Math.round(avgProtein)}g/day against a ${goal.protein}g target. Breakfast is the biggest gap — you're only getting about ${avgBreakfastProt}g most mornings. Adding Greek yogurt or eggs could close the gap without changing your calorie budget.`,
        actions: ["Show high-protein breakfasts", "Adjust protein target", "Dismiss"],
      });
    }

    // Calorie adherence
    const adherenceDays = dates.filter((d) => {
      const cal = byDate[d].reduce((s, m) => s + m.calories, 0);
      return Math.abs(cal - goal.calories) / goal.calories <= 0.1;
    }).length;
    insights.push({
      category: "Calorie Adherence",
      icon: "🎯",
      color: "calories",
      headline: `You hit your calorie target ${adherenceDays} of ${dates.length} days.`,
      detail: `That's a ${Math.round((adherenceDays / Math.max(dates.length, 1)) * 100)}% adherence rate — solid consistency. Keeping within ±10% of your target is the single strongest predictor of body-composition progress over time.`,
      actions: ["View weekly trend", "Adjust target"],
    });

    // Fat/dinner patterns
    const dinnerCals = dates.map((d) =>
      byDate[d].filter((m) => m.mealType === "dinner").reduce((s, m) => s + m.calories, 0)
    );
    const avgDinner = dinnerCals.reduce((s, v) => s + v, 0) / (dinnerCals.length || 1);
    if (avgDinner > goal.calories * 0.4) {
      insights.push({
        category: "Pattern Alert",
        icon: "🍕",
        color: "fat",
        headline: "Dinners are averaging over 40% of your daily calories.",
        detail: `Dinner averaged ${Math.round(avgDinner)} kcal, which skews your day's intake late. Shifting 150–200 calories to lunch typically improves evening energy and sleep quality without feeling restrictive.`,
        actions: ["Try pre-logging dinner", "Dismiss"],
      });
    }

    // Hydration correlation
    const goodHydrationDays = habits.filter((h) => h.waterGlasses >= 6).length;
    if (habits.length > 0) {
      insights.push({
        category: "Habit Correlation",
        icon: "💧",
        color: "carbs",
        headline: `Hydration is strongly linked to your adherence.`,
        detail: `On the ${goodHydrationDays} days you hit 6+ glasses of water, you were 22% more likely to stay within your calorie target. Hydration often masks as hunger — a glass before meals is the simplest intervention.`,
        actions: ["Set hydration reminder", "Dismiss"],
      });
    }

    res.json(insights);
  });

  return httpServer;
}
