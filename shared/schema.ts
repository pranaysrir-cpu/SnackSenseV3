import { pgTable, text, real, serial, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Preset food database
export const foods = pgTable("foods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  servingSize: text("serving_size").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  fiber: real("fiber"),
});

export const insertFoodSchema = createInsertSchema(foods).omit({ id: true });
export type InsertFood = z.infer<typeof insertFoodSchema>;
export type Food = typeof foods.$inferSelect;

// Individual food item within a meal (AI-detected or added)
export interface MealItem {
  name: string;
  grams: number;
  confidence: number; // 0-1
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  bbox?: { x: number; y: number; w: number; h: number }; // percent
}

// Meal entries (logged meals)
export const meals = pgTable("meals", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  time: text("time").notNull(), // HH:MM
  mealType: text("meal_type").notNull(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
  fiber: real("fiber"),
  imageData: text("image_data"),
  source: text("source").notNull(), // 'manual' | 'ai' | 'database' | 'barcode'
  items: jsonb("items").$type<MealItem[]>(),
  avgConfidence: real("avg_confidence"),
});

export const insertMealSchema = createInsertSchema(meals).omit({ id: true });
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type Meal = typeof meals.$inferSelect;

// Daily goals
export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  calories: real("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fat: real("fat").notNull(),
});

export const insertGoalSchema = createInsertSchema(goals).omit({ id: true });
export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Goal = typeof goals.$inferSelect;

// Weight log
export const weights = pgTable("weights", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  value: real("value").notNull(),
});

export const insertWeightSchema = createInsertSchema(weights).omit({ id: true });
export type InsertWeight = z.infer<typeof insertWeightSchema>;
export type Weight = typeof weights.$inferSelect;

// Habits log (per date)
export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  waterGlasses: real("water_glasses").notNull(),
  sleepHours: real("sleep_hours"),
  mood: text("mood"),
});

export const insertHabitSchema = createInsertSchema(habits).omit({ id: true });
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;
