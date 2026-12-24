import type { SVGProps } from "react";

export function Dial(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 96 46" {...props}>
      {[0, 1].map((i) => (
        <g key={i} stroke={i ? "var(--chart-2)" : "var(--chart-1)"} fill="none">
          <circle
            cx={15 + 44 * i}
            cy="12"
            r="7"
            strokeWidth="3"
            strokeDasharray="36 8"
          />
          <path
            d={i ? "M72 12h15" : "M28 12h15"}
            stroke="currentColor"
            strokeWidth="5"
          />
          <path
            d="M9 28h20m12 2 12-5 10 4 10-3 14 2"
            transform={`translate(0 ${i * 10})`}
            strokeWidth="2"
          />
        </g>
      ))}
    </svg>
  );
}
