import { useEffect, useReducer, useRef, useState } from "react";
import { DialogueBubble } from "./DialogueBubble";
import { bindInteraction } from "./interaction";
import { createStageRenderer, runStage } from "./renderer";
import { StageNotice } from "./StageNotice";
import { useStage } from "./StageProvider";
import "./stage.css";

/** 按渲染类型分配画布。切换配置时取消旧的加载与交互，卸载时释放渲染资源。 */
export function Stage() {
  const { current } = useStage();
  const { scene, character } = current;
  const background = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stage] = useState(createStageRenderer);
  const [attempt, retry] = useReducer((n: number) => n + 1, 0);
  // 切换组合或重试后，旧结果立即失效。没有本次结果时显示加载提示。
  const [result, setResult] = useState<{
    current: typeof current;
    attempt: number;
    status: "ready" | "error" | "recovering";
  }>();
  const status =
    result?.current === current && result.attempt === attempt
      ? result.status
      : "loading";
  const [dialogue, setDialogue] = useState({ text: "", visible: false });

  useEffect(() => {
    const target = canvas.current!;
    const backdrop = background.current ?? target;
    const canvases = new Set([backdrop, target]);
    const request = new AbortController();
    const { signal } = request;
    let recoveryTimer: number | undefined;
    let stop: (() => void) | undefined;
    let unbind: (() => void) | undefined;

    /** 取消本次加载、绘制和交互，切换配置时可复用渲染器。 */
    function stopSession() {
      if (signal.aborted) return;
      request.abort();
      stop?.();
      unbind?.();
    }

    /** 允许浏览器恢复 WebGL 上下文，同时清理失效的渲染器。 */
    function lost(event: Event) {
      event.preventDefault();
      stopSession();
      stage.destroy();
      setResult({ current, attempt, status: "recovering" });
      // 部分设备不会再发出恢复事件，超时后允许手动重建画布。
      window.clearTimeout(recoveryTimer);
      recoveryTimer = window.setTimeout(() => {
        console.warn("[Stage] WebGL 上下文恢复超时");
        setResult({ current, attempt, status: "error" });
      }, 10_000);
    }
    for (const surface of canvases) {
      surface.addEventListener("webglcontextlost", lost);
      surface.addEventListener("webglcontextrestored", retry);
    }

    /** 隐藏时保留上一句，让文字和气泡一起淡出。 */
    function showDialogue(text: string) {
      setDialogue((previous) => ({
        text: text || previous.text,
        visible: !!text,
      }));
    }

    /** 加载角色和场景，确认请求仍有效后再启动绘制和交互。 */
    async function start() {
      await stage.load(
        { model: current.scene.model, canvas: backdrop },
        { model: current.character.model, canvas: target },
        signal,
      );
      signal.throwIfAborted();
      stop = runStage(target, stage);
      unbind = bindInteraction(
        target,
        stage.character,
        current.character,
        showDialogue,
      );
      setResult({ current, attempt, status: "ready" });
    }
    start().catch((reason) => {
      if (signal.aborted) return;
      stopSession();
      console.error("[Stage] 加载失败", reason);
      setResult({ current, attempt, status: "error" });
    });
    return () => {
      window.clearTimeout(recoveryTimer);
      for (const surface of canvases) {
        surface.removeEventListener("webglcontextlost", lost);
        surface.removeEventListener("webglcontextrestored", retry);
      }
      stopSession();
    };
  }, [current, attempt, stage]);

  // 卸载时先由上面的 effect 停止绘制和交互，再释放共享渲染资源。
  useEffect(() => () => stage.destroy(), [stage]);

  return (
    <section
      className="stage relative grid min-h-0 min-w-0 place-items-center overflow-hidden bg-card"
      aria-label="角色画面"
    >
      {/* 相同类型共用画布。不同类型时，背景画布位于透明的角色画布下方。 */}
      {scene.model.type !== character.model.type && (
        <canvas
          key={`${scene.model.type}-${attempt}`}
          ref={background}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        />
      )}
      <canvas
        key={`${character.model.type}-${attempt}`}
        ref={canvas}
        aria-label={character.name}
        className="absolute inset-0 size-full touch-none"
      />
      {status === "ready" && (
        <DialogueBubble name={character.name} {...dialogue} />
      )}
      <StageNotice status={status} cover={scene.cover} onRetry={retry} />
    </section>
  );
}
