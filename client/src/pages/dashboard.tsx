import { useState } from "react";
import { Link } from "wouter";
import { CalorieRing } from "@/components/calorie-ring";
import { MacroBar } from "@/components/macro-bar";
import { useAuth } from "@/lib/auth-context";
import { ChevronLeft, ChevronRight, Bell, Flame, MoreVertical } from "lucide-react";
import * as storage from "@/lib/user-storage";

function getDateStr(offset: number = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDateLabel(offset: number): string {
  if (offset === 0) {
    const d = new Date();
    return `Today, ${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })}`;
  }
  const d = new Date();
  d.setDate(d.getDate() + offset);
  if (offset === -1) return `Yesterday, ${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })}`;
  return `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })}`;
}

// Sample journal entries with photos for visual richness
const SAMPLE_JOURNAL = [
  { id: 101, name: "Salmon with Herb & Garlic", calories: 320, servings: 1, image: "/images/salmon.png" },
  { id: 102, name: "Morning Meal", calories: 225, servings: 2, image: "/images/morning_meal.png" },
  { id: 103, name: "Starbucks", calories: 180, servings: 1, image: "/images/starbucks.png" },
  { id: 104, name: "Olive Garden", calories: 450, servings: 1, image: "/images/olive_garden.png" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const username = user?.username || "";
  const [dayOffset, setDayOffset] = useState(0);
  const date = getDateStr(dayOffset);

  const meals = storage.getMealsByDate(username, date);
  const goals = storage.getGoals(username);

  const totals = meals.reduce(
    (a, m) => ({
      calories: a.calories + m.calories,
      protein: a.protein + m.protein,
      carbs: a.carbs + m.carbs,
      fat: a.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  // If the user has real meals, show them; otherwise show sample data
  const hasRealMeals = meals.length > 0;
  const displayCalories = hasRealMeals ? totals.calories : 545;
  const displayProtein = hasRealMeals ? totals.protein : 5;
  const displayCarbs = hasRealMeals ? totals.carbs : 20;
  const displayFat = hasRealMeals ? totals.fat : 2;

  return (
    <div className="max-w-2xl mx-auto px-5 py-6 pb-32" data-testid="page-dashboard">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-full gradient-purple flex items-center justify-center text-white font-bold text-base"
            style={{ boxShadow: "var(--shadow-purple)" }}
          >
            {username ? username.charAt(0).toUpperCase() : "U"}
          </div>
        </div>

        {/* Date navigator */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDayOffset((d) => d - 1)}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          </button>
          <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {formatDateLabel(dayOffset)}
          </span>
          <button
            onClick={() => setDayOffset((d) => Math.min(d + 1, 0))}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
            disabled={dayOffset >= 0}
          >
            <ChevronRight className="h-4 w-4" style={{ color: dayOffset >= 0 ? "var(--text-muted)" : "var(--text-secondary)" }} />
          </button>
        </div>

        <button className="w-9 h-9 rounded-full flex items-center justify-center card hover-lift">
          <Bell className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
        </button>
      </div>

      {/* ── Calorie Ring + Macro Bars ── */}
      <div className="card-elevated p-5 mb-6 animate-fade-up" style={{ animationDelay: "40ms" }}>
        <div className="flex items-start gap-5">
          {/* Left: Semi-circular calorie ring */}
          <div className="flex-shrink-0">
            <CalorieRing consumed={displayCalories} target={goals.calories} size={180} />
          </div>

          {/* Right: Macro progress bars */}
          <div className="flex-1 pt-3">
            <MacroBar label="Protein" value={displayProtein} target={goals.protein} />
            <MacroBar label="Carbs" value={displayCarbs} target={goals.carbs} />
            <MacroBar label="Fat" value={displayFat} target={goals.fat} />
          </div>
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-2 gap-3 mb-6 animate-fade-up" style={{ animationDelay: "60ms" }}>
        <Link href="/meal-builder">
          <div className="card p-3 flex items-center gap-3 cursor-pointer hover-lift scale-press">
            <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "var(--accent-purple-soft)", color: "var(--accent-purple)" }}>
              <span className="text-xl">🍱</span>
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Build Meal</p>
              <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>Custom portions</p>
            </div>
          </div>
        </Link>
        <Link href="/food-catalog">
          <div className="card p-3 flex items-center gap-3 cursor-pointer hover-lift scale-press">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-50 text-green-600">
              <span className="text-xl">🔍</span>
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Food Catalog</p>
              <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>Browse 1000+ items</p>
            </div>
          </div>
        </Link>
      </div>

      {/* ── My Journal Section ── */}
      <div className="flex items-center justify-between mb-4 animate-fade-up" style={{ animationDelay: "80ms" }}>
        <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
          My Journal
        </h2>
        <Link href="/meal-builder">
          <button className="text-xs font-medium" style={{ color: "var(--accent-purple)" }}>
            + Add Meal
          </button>
        </Link>
      </div>

      {/* ── 2×2 Journal Card Grid ── */}
      <div className="grid grid-cols-2 gap-3 animate-fade-up" style={{ animationDelay: "120ms" }}>
        {hasRealMeals
          ? meals.map((meal, idx) => (
              <div key={meal.id} className="journal-card animate-fade-up" style={{ animationDelay: `${140 + idx * 50}ms` }}>
                <div className="relative">
                  <div
                    className="w-full h-[6.5rem] rounded-t-[1rem]"
                    style={{
                      background: `linear-gradient(135deg, ${["#7C5CFC", "#F97316", "#06B6D4", "#22C55E"][idx % 4]}40, ${["#A78BFA", "#FDBA74", "#67E8F9", "#86EFAC"][idx % 4]}40)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span className="text-4xl">{["🐟", "🌅", "☕", "🍝"][idx % 4]}</span>
                  </div>
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/70 backdrop-blur flex items-center justify-center">
                    <MoreVertical className="h-3 w-3" style={{ color: "var(--text-secondary)" }} />
                  </div>
                </div>
                <div className="journal-card-info">
                  <p className="text-xs font-semibold line-clamp-1" style={{ color: "var(--text-primary)" }}>
                    {meal.name}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="flex items-center gap-1">
                      <Flame className="h-3 w-3" style={{ color: "#F97316" }} />
                      <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--text-secondary)" }}>
                        {Math.round(meal.calories)} kcal
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full" style={{ background: "var(--accent-purple-soft)" }}>
                      <span className="text-[10px] font-medium" style={{ color: "var(--accent-purple)" }}>
                        x1
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          : SAMPLE_JOURNAL.map((item, idx) => (
              <div key={item.id} className="journal-card animate-fade-up" style={{ animationDelay: `${140 + idx * 50}ms` }}>
                <div className="relative">
                  <img src={item.image} alt={item.name} className="w-full h-[6.5rem] object-cover rounded-t-[1rem]" />
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/70 backdrop-blur flex items-center justify-center">
                    <MoreVertical className="h-3 w-3" style={{ color: "var(--text-secondary)" }} />
                  </div>
                </div>
                <div className="journal-card-info">
                  <p className="text-xs font-semibold line-clamp-1" style={{ color: "var(--text-primary)" }}>
                    {item.name}
                  </p>
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="flex items-center gap-1">
                      <Flame className="h-3 w-3" style={{ color: "#F97316" }} />
                      <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--text-secondary)" }}>
                        {item.calories} kcal
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full" style={{ background: "var(--accent-purple-soft)" }}>
                      <span className="text-[10px] font-medium" style={{ color: "var(--accent-purple)" }}>
                        x{item.servings}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
