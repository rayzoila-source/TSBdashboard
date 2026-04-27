import { useEffect, useState } from "react";

interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  height?: number;
  animated?: boolean;
  showLabel?: boolean;
}

export default function ProgressBar({
  value,
  color,
  height = 8,
  animated = true,
  showLabel = false,
}: ProgressBarProps) {
  const [width, setWidth] = useState(0);

  const resolvedColor = color ?? (
    value >= 100 ? '#10b981' :
    value >= 75 ? '#f59e0b' :
    '#ef4444'
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(Math.min(value, 100));
    }, 100);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className="w-full">
      <div
        className="w-full rounded-sm overflow-hidden"
        style={{ background: '#2a2d38', height }}
      >
        <div
          className="h-full rounded-sm"
          style={{
            width: animated ? `${width}%` : `${value}%`,
            background: resolvedColor,
            transition: animated ? 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
            boxShadow: `0 0 8px ${resolvedColor}60`,
          }}
        />
      </div>
      {showLabel && (
        <div className="text-right mt-1 text-xs font-mono" style={{ color: resolvedColor }}>
          {value}%
        </div>
      )}
    </div>
  );
}
