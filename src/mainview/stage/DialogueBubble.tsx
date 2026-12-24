import { BubbleBackground } from "./BubbleBackground";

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
      <BubbleBackground
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      />
      <p key={text}>{text}</p>
    </div>
  );
}
