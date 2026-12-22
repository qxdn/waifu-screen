/** 等待和出错时共用的小平板，颜色跟随当前主题。 */
export function Tablet({ failed }: { failed: boolean }) {
  return (
    <svg
      className="load-tablet"
      aria-hidden
      viewBox="0 0 200 170"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="98"
        cy="151"
        rx="54"
        ry="6"
        fill="var(--primary)"
        opacity=".12"
      />
      <g className={failed ? undefined : "motion-safe:animate-pulse"}>
        <path
          d="m24 54 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z M162 120l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"
          fill="var(--boot-mark)"
        />
        <path d="m29 25 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="var(--chart-2)" />
      </g>
      <g transform={failed ? "rotate(-10 96 94)" : undefined}>
        <ellipse
          cx="95"
          cy="32"
          rx="35"
          ry="7"
          stroke="white"
          strokeWidth="9"
        />
        <ellipse
          cx="95"
          cy="32"
          rx="35"
          ry="7"
          stroke="var(--boot-mark)"
          strokeWidth="5"
        />
        <rect
          x="38"
          y="52"
          width="116"
          height="85"
          rx="18"
          fill="var(--background)"
          stroke="var(--foreground)"
          strokeWidth="4"
        />
        <rect
          x="38"
          y="47"
          width="116"
          height="84"
          rx="18"
          fill="white"
          stroke="var(--foreground)"
          strokeWidth="4"
        />
        <rect
          x="47"
          y="56"
          width="98"
          height="66"
          rx="11"
          fill="var(--foreground)"
        />
        <path
          d="M58 56h57l-56 66q-12 0-12-11V67q0-11 11-11"
          fill="white"
          opacity=".075"
        />
        {failed ? (
          <>
            <path
              d="m68 79 12 7-12 6m56-13-12 7 12 6M90 104q6-9 12 0"
              stroke="white"
              strokeWidth="5"
            />
            <path d="M60 100h8m56 0h8" stroke="#ffa6b9" strokeWidth="5" />
            <g transform="translate(5 -4) rotate(19 151 57)">
              <path
                d="M144 32q7-12 14 0l22 38q6 11-7 11h-44q-13 0-7-11Z"
                fill="#ffdf53"
                stroke="white"
                strokeWidth="5"
              />
              <path
                d="M151 44v14m0 10v.3"
                stroke="var(--foreground)"
                strokeWidth="6"
              />
            </g>
          </>
        ) : (
          <path
            d="M74 89h.1M96 89h.1M118 89h.1"
            stroke="var(--boot-mark)"
            strokeWidth="11"
            className="motion-safe:animate-pulse"
          />
        )}
      </g>
    </svg>
  );
}
