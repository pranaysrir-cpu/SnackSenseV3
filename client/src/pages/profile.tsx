import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Target,
  Bell,
  Shield,
  Heart,
  ChevronRight,
  LogOut,
  Sparkles,
} from "lucide-react";
import * as storage from "@/lib/user-storage";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const username = user?.username || "";

  const currentGoals = storage.getGoals(username);

  const [calories, setCalories] = useState<number>(currentGoals.calories);
  const [protein, setProtein] = useState<number>(currentGoals.protein);
  const [carbs, setCarbs] = useState<number>(currentGoals.carbs);
  const [fat, setFat] = useState<number>(currentGoals.fat);

  useEffect(() => {
    setCalories(currentGoals.calories);
    setProtein(currentGoals.protein);
    setCarbs(currentGoals.carbs);
    setFat(currentGoals.fat);
  }, [username]);

  const changed =
    calories !== currentGoals.calories ||
    protein !== currentGoals.protein ||
    carbs !== currentGoals.carbs ||
    fat !== currentGoals.fat;

  const saveGoals = () => {
    storage.setGoals(username, { calories, protein, carbs, fat });
    toast({ title: "Goals updated", description: "Your targets are saved." });
  };

  const allMeals = storage.getAllMeals(username);
  const dayCount = new Set(allMeals.map((m) => m.date)).size;

  return (
    <div className="min-h-screen px-5 pt-10 pb-8 max-w-2xl mx-auto">
      {/* Profile header */}
      <div className="flex items-center gap-4 mb-8 animate-fade-up">
        <div
          className="h-16 w-16 rounded-full gradient-purple flex items-center justify-center text-white text-xl font-bold"
          style={{ boxShadow: "var(--shadow-purple)" }}
        >
          {username.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
            {username.charAt(0).toUpperCase() + username.slice(1)}
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {dayCount}-day tracking · Free forever
          </p>
        </div>
      </div>

      {/* Free forever banner */}
      <div
        className="rounded-2xl p-5 mb-6 relative overflow-hidden animate-fade-up"
        style={{
          background: "linear-gradient(135deg, rgba(124,92,252,0.12) 0%, rgba(6,182,212,0.08) 100%)",
          border: "1px solid var(--border-purple)",
          animationDelay: "40ms",
        }}
      >
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "var(--accent-purple)" }} />
          <div>
            <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Free forever</h3>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              No subscriptions, no paywalls, no premium tiers. Every feature — including AI meal
              detection and coaching — is always free.
            </p>
          </div>
        </div>
      </div>

      {/* Daily targets — editable */}
      <section className="card-elevated p-5 mb-5 animate-fade-up" style={{ animationDelay: "80ms" }}>
        <div className="flex items-center gap-2 mb-4">
          <Target className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Daily targets</h2>
        </div>

        <GoalSlider label="Calories" value={calories} min={1200} max={4000} step={50} suffix="kcal" gradient="calories" onChange={setCalories} />
        <GoalSlider label="Protein" value={protein} min={50} max={300} step={5} suffix="g" gradient="protein" onChange={setProtein} />
        <GoalSlider label="Carbs" value={carbs} min={50} max={500} step={5} suffix="g" gradient="carbs" onChange={setCarbs} />
        <GoalSlider label="Fat" value={fat} min={20} max={200} step={5} suffix="g" gradient="fat" onChange={setFat} />

        {changed && (
          <button
            onClick={saveGoals}
            className="w-full mt-4 py-3 rounded-xl text-white text-sm font-semibold scale-press gradient-purple"
            style={{ boxShadow: "var(--shadow-purple)" }}
            data-testid="button-save-goals"
          >
            Save targets
          </button>
        )}
      </section>

      {/* Settings list */}
      <section className="card-elevated overflow-hidden mb-5 animate-fade-up" style={{ animationDelay: "120ms" }}>
        <SettingRow icon={<Bell className="h-4 w-4" />} label="Notifications" caption="Meal reminders, coach updates" />
        <SettingRow icon={<Heart className="h-4 w-4" />} label="Dietary preferences" caption="Vegetarian, allergens" />
        <SettingRow icon={<Shield className="h-4 w-4" />} label="Privacy" caption="Your data stays on your device" />
        <SettingRow icon={<User className="h-4 w-4" />} label="Account" caption={`Logged in as ${username}`} last />
      </section>

      {/* Logout button */}
      <button
        onClick={logout}
        className="w-full card flex items-center justify-center gap-2 py-3.5 text-sm font-medium scale-press hover-lift animate-fade-up"
        style={{ color: "var(--accent-red)", animationDelay: "160ms" }}
        data-testid="button-logout"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>

      <p className="text-center text-[11px] mt-6" style={{ color: "var(--text-muted)" }}>
        NutriScan · v1.0 · Snap. Track. Transform.
      </p>
    </div>
  );
}

function GoalSlider({
  label,
  value,
  min,
  max,
  step,
  suffix,
  gradient,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  gradient: "calories" | "protein" | "carbs" | "fat";
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;

  const GRADIENT_MAP = {
    calories: "linear-gradient(90deg, #F97316, #EF4444)",
    protein: "linear-gradient(90deg, #7C5CFC, #A78BFA)",
    carbs: "linear-gradient(90deg, #06B6D4, #22C55E)",
    fat: "linear-gradient(90deg, #F97316, #FBBF24)",
  };

  return (
    <div className="mb-4 last:mb-0">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</span>
        <span className={`text-sm font-bold tabular-nums text-gradient-${gradient}`}>
          {value.toLocaleString()}
          <span className="text-[10px] font-medium ml-0.5" style={{ color: "var(--text-muted)" }}>{suffix}</span>
        </span>
      </div>
      <div className="relative h-2 rounded-full overflow-hidden" style={{ background: "#E5E7EB" }}>
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${pct}%`, background: GRADIENT_MAP[gradient] }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-[-8px] opacity-0 h-4 cursor-pointer relative z-10"
        data-testid={`slider-${label.toLowerCase()}`}
        aria-label={label}
      />
    </div>
  );
}

function SettingRow({
  icon,
  label,
  caption,
  last,
}: {
  icon: React.ReactNode;
  label: string;
  caption: string;
  last?: boolean;
}) {
  return (
    <button
      className={`w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors scale-press text-left ${
        last ? "" : "border-b"
      }`}
      style={{ borderColor: "var(--border-light)" }}
    >
      <div
        className="h-8 w-8 rounded-lg flex items-center justify-center"
        style={{ background: "var(--accent-purple-soft)", color: "var(--accent-purple)" }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{label}</div>
        <div className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>{caption}</div>
      </div>
      <ChevronRight className="h-4 w-4" style={{ color: "var(--text-muted)" }} />
    </button>
  );
}
