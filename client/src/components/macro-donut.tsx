import { useEffect, useState } from "react";

interface MacroDonutProps {
  label: string;
  percentage: number;
  grams: number;
  color: string;
  bgColor: string;
  size?: number;
}

export function MacroDonut({ label, percentage, grams, color, bgColor, size = 80 }: MacroDonutProps) {
  const [animValue, setAnimValue] = useState(0);
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    const start = performance.now();
    const duration = 800;
    let raf: number;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // ease out cubic
      setAnimValue(percentage * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [percentage]);

  const offset = circumference - (animValue / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={bgColor}
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[13px] font-bold tabular-nums" style={{ color }}>
            {Math.round(animValue)}%
          </span>
        </div>
      </div>
      <span className="text-[11px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
        {grams}g
      </span>
      <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
    </div>
  );
}
