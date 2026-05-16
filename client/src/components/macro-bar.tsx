interface MacroBarProps {
  label: "Protein" | "Carbs" | "Fat";
  value: number;
  target: number;
}

const COLORS = {
  Protein: { gradient: "linear-gradient(90deg, #7C5CFC, #A78BFA)", text: "var(--accent-purple)", bg: "#EDE9FE", dot: "#7C5CFC" },
  Carbs: { gradient: "linear-gradient(90deg, #06B6D4, #22C55E)", text: "#06B6D4", bg: "#ECFDF5", dot: "#22C55E" },
  Fat: { gradient: "linear-gradient(90deg, #F97316, #FBBF24)", text: "#F97316", bg: "#FEF3C7", dot: "#F97316" },
};

export function MacroBar({ label, value, target }: MacroBarProps) {
  const pct = Math.min((value / target) * 100, 100);
  const color = COLORS[label];

  return (
    <div className="flex items-center gap-2.5 mb-2.5 last:mb-0">
      <div
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: color.dot }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between mb-1">
          <span className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
            {label}
          </span>
          <span className="text-[11px] font-semibold tabular-nums" style={{ color: color.text }}>
            {Math.round(value)}/{target}g
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: color.bg }}>
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${pct}%`,
              background: color.gradient,
            }}
          />
        </div>
      </div>
    </div>
  );
}
