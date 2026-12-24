import type { SVGProps } from "react";

/** 尖角和圆角共用一条轮廓，避免半透明填充在接缝处叠色。 */
export function BubbleBackground(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 980 200" {...props}>
      <path
        d="M96 1.6 120 -32 118 1.6H880a98.4 98.4 0 0 1 0 196.8H100A98.4 98.4 0 0 1 96 1.6Z"
        fill="#f5f7fd"
        fillOpacity=".933"
        stroke="white"
        strokeOpacity=".77"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
