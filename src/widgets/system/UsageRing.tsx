export function UsageRing({ value }: { value: number | null }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="monitor-ring"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
    >
      <circle cx="32" cy="32" r="28" opacity=".15" />
      {/* 将圆周长归一到 100，直接用占用百分比作为弧长，从正上方起画。 */}
      <circle
        cx="32"
        cy="32"
        r="28"
        pathLength="100"
        transform="rotate(-90 32 32)"
        strokeLinecap="round"
        strokeDasharray={`${value ?? 0} 100`}
        strokeOpacity={value ? 1 : 0}
      />
    </svg>
  );
}
