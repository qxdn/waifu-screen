import type { SVGProps } from "react";

export function WarningIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 62 62" {...props}>
      <path
        fill="#ffde51"
        d="M26 9Q31 0 36 9L59 49Q63 56 55 56H7Q-1 56 3 49Z"
      />
      <path
        d="M31 22v14m0 10v.2"
        stroke="#253b5a"
        strokeWidth="5.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
