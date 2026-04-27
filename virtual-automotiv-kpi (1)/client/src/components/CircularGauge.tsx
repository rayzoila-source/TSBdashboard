import { useEffect, useState } from "react";

interface CircularGaugeProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  suffix?: string;
}

export default function CircularGauge({
  value,
  size = 100,
  strokeWidth = 8,
  color,
  label,
  suffix = "%",
}: CircularGaugeProps) {
  const [animatedValue, setAnimatedValue] = useState(0);

  const resolvedColor = color ?? (
    value >= 75 ? '#10b981' :
    value >= 50 ? '#f59e0b' :
    '#ef4444'
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      let start = 0;
      const end = value;
      const duration = 1400;
      const startTime = performance.now();

      const animate = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAnimatedValue(Math.round(eased * end));
        if (progress < 1) requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    }, 200);
    return () => clearTimeout(timer);
  }, [value]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedValue / 100) * circumference;
  const center = size / 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#2a2d38"
            strokeWidth={strokeWidth}
          />
          {/* Fill */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={resolvedColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.05s linear',
              filter: `drop-shadow(0 0 4px ${resolvedColor}80)`,
            }}
          />
        </svg>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          <span
            className="font-bold leading-none"
            style={{ fontSize: size * 0.22, color: resolvedColor }}
          >
            {animatedValue}{suffix}
          </span>
        </div>
      </div>
      {label && (
        <span
          className="text-center leading-tight"
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 11,
            color: '#9ca3af',
            maxWidth: size,
            textAlign: 'center',
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
