interface DialogueBubbleProps {
  name: string;
  text: string;
  visible: boolean;
}

/** 角色名只供读屏使用。换句时仅淡入新文字，气泡保持原位。 */
export function DialogueBubble({ name, text, visible }: DialogueBubbleProps) {
  return (
    <div
      role="status"
      aria-label={name}
      aria-hidden={!visible}
      className="stage-dialogue"
    >
      {/* 尖角和圆角共用一条轮廓，避免半透明填充在接缝处叠色。 */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
        viewBox="0 0 980 200"
      >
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
      <p key={text}>{text}</p>
    </div>
  );
}
