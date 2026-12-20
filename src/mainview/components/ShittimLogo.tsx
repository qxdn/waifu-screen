import "./shittim-logo.css";

type ShittimLogoProps = {
  className?: string;
  loop?: boolean;
  /** 入场完成时触发一次，后续呼吸动画不会重复触发。 */
  onFinish?: () => void;
};

export function ShittimLogo({
  className = "size-16",
  loop = false,
  onFinish,
}: ShittimLogoProps) {
  return (
    <svg
      viewBox="0 0 540 540"
      className={`shittim-logo ${className}`}
      data-loop={loop}
      fill="currentColor"
      aria-hidden
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onFinish?.();
      }}
    >
      <circle
        cx="270"
        cy="270"
        r="247"
        stroke="currentColor"
        strokeOpacity=".36"
        strokeWidth="24"
        fill="none"
        pathLength="1"
        transform="rotate(-90 270 270)"
      />
      <path d="M137 135L176 75Q180 68 188 68H349Q357 68 361 76L400 135Z" />
      <path d="M311 139H399L355 205Z" />
      <path d="M224 136L312 269L268 332L180 201Z" />
      <path d="M315 273L402 404L359 471H185L141 404L185 339L229 404H315L270 336Z" />
    </svg>
  );
}
