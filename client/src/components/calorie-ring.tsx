import { useEffect, useState } from "react";
import { Flame } from "lucide-react";

interface CalorieRingProps {
  consumed: number;
  target: number;
  size?: number;
}

export function CalorieRing({ consumed, target, size = 200 }: CalorieRingProps) {
  const [animValue, setAnimValue] = useState(0);
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  // Semi-circle: 180 degrees = π radians
  const halfCircumference = Math.PI * radius;
  const progress = Math.min(consumed / target, 1);
  const remaining = Math.max(0, target - consumed);

  useEffect(() => {
    const start = performance.now();
    const duration = 1000;
    let raf: number;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.7 ? (t / 0.7) * 1.08 : 1.08 - ((t - 0.7) / 0.3) * 0.08;
      setAnimValue(progress * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  const offset = halfCircumference - Math.min(animValue, 1) * halfCircumference;

  return (
    <div className="relative flex flex-col items-center" style={{ width: size, height: size * 0.62 }}>
      <svg width={size} height={size * 0.62} viewBox={`0 0 ${size} ${size * 0.62}`}>
        <defs>
          <linearGradient id="semi-ring-gradient" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#7C5CFC" />
            <stop offset="50%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>
        </defs>
        {/* Background track — semi circle from left to right (180°) */}
        <path
          d={`M ${strokeWidth / 2} ${size * 0.58} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size * 0.58}`}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          opacity={0.5}
        />
        {/* Progress arc */}
        <path
          d={`M ${strokeWidth / 2} ${size * 0.58} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size * 0.58}`}
          fill="none"
          stroke="url(#semi-ring-gradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={halfCircumference}
          strokeDashoffset={offset}
          style={{ filter: "drop-shadow(0 0 6px rgba(124, 92, 252, 0.25))" }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "0.25rem" }}>
        <div className="flex flex-col items-center">
          <span className="text-[32px] font-extrabold tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
            {Math.round(consumed).toLocaleString()}
          </span>
          <span className="text-xs font-medium mt-1" style={{ color: "var(--text-muted)" }}>
            {remaining.toLocaleString()} kcal left
          </span>
        </div>
      </div>
    </div>
  );
}
