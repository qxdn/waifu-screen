import type { SVGProps } from "react";

export function List(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 96 46" {...props}>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 ${8 + i * 10})`}>
          <path d="M8 0h13m51 0h16" stroke="currentColor" strokeWidth="4" />
          <path
            d={i % 2 ? "M29 1l9-3 9 4 8-3 9 2" : "M29 2l8-2 6 2 7-5 7 4 7-2"}
            stroke={i % 2 ? "var(--chart-2)" : "var(--chart-1)"}
            strokeWidth="2"
            fill="none"
          />
        </g>
      ))}
    </svg>
  );
}
