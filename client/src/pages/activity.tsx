import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Share2, Search, Settings, Plus, Play, Utensils, Dumbbell, Coffee, Apple } from "lucide-react";
import * as storage from "@/lib/user-storage";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getWeekDates() {
  const today = new Date();
  const currentDay = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      date: d.getDate(),
      dateStr: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
      isToday: d.toDateString() === today.toDateString(),
    };
  });
}

const ACTIVITY_ICONS: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  exercise: { icon: <Dumbbell className="h-4 w-4" />, color: "#22C55E", bg: "#DCFCE7" },
  meal: { icon: <Utensils className="h-4 w-4" />, color: "#7C5CFC", bg: "#EDE9FE" },
  snack: { icon: <Apple className="h-4 w-4" />, color: "#F97316", bg: "#FEF3C7" },
  jogging: { icon: <Play className="h-4 w-4" />, color: "#22C55E", bg: "#DCFCE7" },
  breakfast: { icon: <Coffee className="h-4 w-4" />, color: "#7C5CFC", bg: "#EDE9FE" },
};

function formatTime(time: string): { hour: string; period: string } {
  const [h, m] = time.split(":");
  const hourNum = parseInt(h);
  const period = hourNum >= 12 ? "PM" : "AM";
  const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
  return { hour: `${displayHour}:${m}`, period };
}

export default function ActivityPage() {
  const { user } = useAuth();
  const username = user?.username || "";
  const weekDates = getWeekDates();
  const todayIdx = weekDates.findIndex((d) => d.isToday);
  const [activeDay, setActiveDay] = useState(todayIdx >= 0 ? todayIdx : 0);
  const [showAddModal, setShowAddModal] = useState(false);
  const [, setRefresh] = useState(0);

  const selectedDate = weekDates[activeDay]?.dateStr || "";
  const activities = storage.getActivitiesByDate(username, selectedDate);
  const meals = storage.getMealsByDate(username, selectedDate);

  // Merge meals into timeline
  type TimelineItem = {
    id: string;
    time: string;
    name: string;
    type: string;
    duration?: string;
    calories?: number;
  };

  const timeline: TimelineItem[] = [
    ...activities.map((a) => ({
      id: `a-${a.id}`,
      time: a.time,
      name: a.name,
      type: a.type,
      duration: a.duration,
      calories: a.calories,
    })),
    ...meals.map((m) => ({
      id: `m-${m.id}`,
      time: m.time,
      name: m.name,
      type: m.mealType === "snack" ? "snack" : "meal",
      calories: Math.round(m.calories),
    })),
  ].sort((a, b) => a.time.localeCompare(b.time));

  // Group by hour
  const grouped: Record<string, TimelineItem[]> = {};
  timeline.forEach((item) => {
    const hour = item.time.split(":")[0] + ":00";
    grouped[hour] = grouped[hour] || [];
    grouped[hour].push(item);
  });
  const hours = Object.keys(grouped).sort();

  const dailyCalories = meals.reduce((s, m) => s + m.calories, 0);

  // Add activity handler
  const [newName, setNewName] = useState("");
  const [newTime, setNewTime] = useState("08:00");
  const [newType, setNewType] = useState<"exercise" | "meal" | "snack">("exercise");
  const [newDuration, setNewDuration] = useState("");

  const addActivity = () => {
    if (!newName.trim()) return;
    storage.createActivity(username, {
      date: selectedDate,
      time: newTime,
      name: newName,
      type: newType,
      duration: newDuration || undefined,
    });
    setNewName("");
    setNewDuration("");
    setShowAddModal(false);
    setRefresh((n) => n + 1);
  };

  return (
    <div className="max-w-2xl mx-auto px-5 pt-6 pb-32" data-testid="page-activity">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-fade-up">
        <button className="w-9 h-9 rounded-full flex items-center justify-center card">
          <Share2 className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
        </button>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-full flex items-center justify-center card">
            <Search className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          </button>
          <button className="w-9 h-9 rounded-full flex items-center justify-center card">
            <Settings className="h-4 w-4" style={{ color: "var(--text-secondary)" }} />
          </button>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-6 animate-fade-up" style={{ animationDelay: "40ms" }}>
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Calories
        </h1>
        {dailyCalories > 0 && (
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {Math.round(dailyCalories)} kcal tracked today
          </p>
        )}
      </div>

      {/* Week/Days toggle */}
      <div className="flex justify-center mb-4 animate-fade-up" style={{ animationDelay: "60ms" }}>
        <div
          className="flex rounded-xl p-1"
          style={{ background: "var(--bg-secondary)" }}
        >
          <button className="px-4 py-1.5 text-xs font-medium rounded-lg" style={{ color: "var(--text-muted)" }}>
            Week
          </button>
          <button className="px-4 py-1.5 text-xs font-medium rounded-lg bg-white shadow-sm" style={{ color: "var(--accent-purple)" }}>
            Days
          </button>
        </div>
        <button className="ml-3 w-8 h-8 rounded-full flex items-center justify-center card">
          <svg className="h-4 w-4" style={{ color: "var(--text-secondary)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>
      </div>

      {/* Day selector pills */}
      <div className="flex gap-2 justify-center mb-8 animate-fade-up" style={{ animationDelay: "80ms" }}>
        {weekDates.map((d, i) => (
          <button
            key={i}
            onClick={() => setActiveDay(i)}
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-2xl transition-all scale-press ${
              activeDay === i ? "gradient-purple text-white shadow-md" : ""
            }`}
            style={activeDay !== i ? { color: "var(--text-muted)" } : { boxShadow: "var(--shadow-purple)" }}
            data-testid={`day-${DAY_NAMES[i].toLowerCase()}`}
          >
            <span className="text-[10px] font-medium">{DAYS[i]}</span>
            <span className="text-sm font-bold">{d.date}</span>
          </button>
        ))}
      </div>

      {/* Add activity button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white gradient-purple scale-press"
          style={{ boxShadow: "var(--shadow-purple)" }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Activity
        </button>
      </div>

      {/* Timeline */}
      {timeline.length === 0 ? (
        <div className="card-elevated p-8 text-center animate-fade-up">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No activities for this day yet. Add meals or exercises to see them here.
          </p>
        </div>
      ) : (
        <div className="space-y-1 animate-fade-up" style={{ animationDelay: "100ms" }}>
          {hours.map((hour, hi) => (
            <div key={hour}>
              {/* Hour label */}
              <div className="flex items-center gap-3 mb-2 mt-4">
                <span className="text-xs font-bold tabular-nums" style={{ color: "var(--text-primary)", minWidth: 48 }}>
                  {formatTime(hour).hour}
                </span>
                <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                  {formatTime(hour).period}
                </span>
              </div>

              {/* Items in this hour */}
              {grouped[hour].map((item) => {
                const style = ACTIVITY_ICONS[item.type] || ACTIVITY_ICONS.meal;
                const { hour: itemTime } = formatTime(item.time);
                return (
                  <div
                    key={item.id}
                    className="card ml-4 px-4 py-3 mb-2 flex items-center gap-3 hover-lift scale-press"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: style.bg, color: style.color }}
                    >
                      {style.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                        {item.name}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {item.time}
                        {item.duration ? ` - ${item.duration}` : ""}
                      </p>
                    </div>
                    {item.calories && (
                      <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--accent-purple)" }}>
                        {item.calories} kcal
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Add Activity Modal */}
      {showAddModal && (
        <>
          <div className="fixed inset-0 bg-black/20 z-40 animate-fade-in" onClick={() => setShowAddModal(false)} />
          <div className="fixed bottom-0 left-0 right-0 z-50 animate-slide-up">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-t-3xl p-6 shadow-lg" style={{ borderTop: "1px solid var(--border-light)" }}>
                <h3 className="text-lg font-bold mb-4" style={{ color: "var(--text-primary)" }}>Add Activity</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                      Activity Name
                    </label>
                    <input
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Morning Jog, Yoga Session"
                      className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                      style={{ background: "var(--bg-input)", border: "1px solid var(--border-light)", color: "var(--text-primary)" }}
                    />
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        Time
                      </label>
                      <input
                        type="time"
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg-input)", border: "1px solid var(--border-light)", color: "var(--text-primary)" }}
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                        Duration (optional)
                      </label>
                      <input
                        type="text"
                        value={newDuration}
                        onChange={(e) => setNewDuration(e.target.value)}
                        placeholder="e.g. 30 min"
                        className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                        style={{ background: "var(--bg-input)", border: "1px solid var(--border-light)", color: "var(--text-primary)" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                      Type
                    </label>
                    <div className="flex gap-2">
                      {(["exercise", "meal", "snack"] as const).map((t) => (
                        <button
                          key={t}
                          onClick={() => setNewType(t)}
                          className={`chip flex-1 justify-center ${newType === t ? "chip-active" : ""}`}
                        >
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowAddModal(false)}
                      className="flex-1 py-3 rounded-xl text-sm font-medium card scale-press"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addActivity}
                      className="flex-1 py-3 rounded-xl text-sm font-semibold text-white gradient-purple scale-press"
                      style={{ boxShadow: "var(--shadow-purple)" }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
