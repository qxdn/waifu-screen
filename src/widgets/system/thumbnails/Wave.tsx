import type { SVGProps } from "react";

export function Wave(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 96 46" {...props}>
      <path d="M8 10h31m18 0h31" stroke="currentColor" strokeWidth="6" />
      <path d="M8 18h20m29 0h13" stroke="currentColor" strokeWidth="2" />
      <path
        d="M0 39L14 30 25 35 43 23 62 36 80 26 96 32V46H0Z"
        fill="var(--chart-1)"
        opacity=".25"
      />
      <path
        d="M0 39L14 30 25 35 43 23 62 36 80 26 96 32"
        fill="none"
        stroke="var(--chart-1)"
        strokeWidth="2"
      />
      <path
        d="M0 43L22 39 32 41 48 37 60 40 75 35 96 42"
        fill="none"
        stroke="var(--chart-2)"
        strokeWidth="2"
      />
    </svg>
  );
}
