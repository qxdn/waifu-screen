import type {
  CharacterConfig,
  CharacterController,
  CharacterEventContext,
  CharacterEvents,
  HitArea,
} from "./types";

/** 一条带显示时长和优先级的本地对白。 */
export interface DialogueMessage {
  text: string;
  /** 数值越大优先级越高，同级可替换。 */
  priority: number;
  /** 对白显示时长，单位为秒。 */
  duration: number;
}

/**
 * 管理同一气泡中的对白。新消息的优先级达到当前值时，替换文本并重新计时。
 * 到期或调用 `clear()` 时，向 `show` 传入空字符串以隐藏气泡。
 */
export function createDialogue(show: (text: string) => void) {
  let priority = 0;
  let timer: ReturnType<typeof setTimeout>;
  /** 取消自动隐藏计时，清空对白并重置优先级。 */
  function clear() {
    clearTimeout(timer);
    priority = 0;
    show("");
  }
  return {
    /** 尝试替换当前对白，优先级较低的消息会被忽略。 */
    send(message: DialogueMessage) {
      if (message.priority < priority) return;
      clearTimeout(timer);
      priority = message.priority;
      show(message.text);
      timer = setTimeout(clear, message.duration * 1000);
    },
    clear,
  };
}

/**
 * 绑定画布手势并通知角色入场。具体的动作和台词由角色事件决定。
 * 切换角色或卸载时调用返回的清理函数，移除监听、结束按压并清除对白。
 */
export function bindInteraction<Extra extends string>(
  canvas: HTMLCanvasElement,
  character: CharacterController<Extra>,
  config: CharacterConfig<Extra>,
  show: (text: string) => void,
) {
  const messages = createDialogue(show);
  const { events } = config;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  type Area = HitArea<Extra>;
  let press:
    | {
        id: number;
        area: Area;
        x: number;
        y: number;
        holding: boolean;
      }
    | undefined;

  /** 将指针的窗口坐标转为画布内的 CSS 像素坐标。 */
  function point(e: PointerEvent): [number, number] {
    const rect = canvas.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top];
  }

  /** 命中检测和视线跟随使用相同的画布坐标。 */
  function hit(e: PointerEvent) {
    return character.hitTest?.(...point(e));
  }

  /** 普通点击最多偏移 12 个 CSS 像素，持续按压允许在同一部位滑动。 */
  function movedTooFar(e: PointerEvent) {
    if (!press || press.holding) return false;
    return Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12;
  }

  /** 事件回调共用动画控制器，按事件来源设置对白优先级和显示时长。 */
  function context(
    priority: number,
    duration: number,
  ): CharacterEventContext<Extra> {
    return {
      character,
      say(lines) {
        if (!lines.length) return;
        const text =
          typeof lines === "string"
            ? lines
            : lines[Math.floor(Math.random() * lines.length)];
        if (text) messages.send({ text, priority, duration });
      },
    };
  }

  /** 仅分发命中事件，欢迎事件无需命中部位。 */
  function onHit(
    event: Exclude<keyof CharacterEvents<Extra>, "onWelcome">,
    area: Area,
  ) {
    return (
      events?.[event]?.(area, context(event === "onPress" ? 40 : 30, 4)) ===
      true
    );
  }

  /** 每次按下只结算一次，释放捕获引发的后续事件不会再次触发回调。 */
  function finish(up?: PointerEvent) {
    if (up?.pointerType === "mouse") character.lookAt?.(...point(up));
    else character.lookAt?.();
    if (!press) return;
    const { id, area, holding } = press;
    // 松开前可能没有最后一次 pointermove，必须用松开位置再检查一次。
    const cancelled = !up || movedTooFar(up) || hit(up) !== area;
    press = undefined;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);

    if (cancelled) {
      onHit("onCancel", area);
    } else {
      onHit(holding ? "onRelease" : "onTap", area);
    }
  }

  /** 仅取消当前指针的按压，窗口失焦时无条件取消。 */
  function cancel(event?: PointerEvent) {
    if (!event || event.pointerId === press?.id) finish();
  }

  events?.onWelcome?.(context(20, 5));

  // 只跟踪一个主指针。由角色决定是否开始持续按压。
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary) {
        cancel();
        return;
      }
      if (e.button !== 0) return;
      const area = hit(e);
      if (!area) return;
      if (press) cancel();
      canvas.setPointerCapture(e.pointerId);
      const holding = onHit("onPress", area);
      press = { id: e.pointerId, area, x: e.clientX, y: e.clientY, holding };
    },
    options,
  );

  // 普通点击超出阈值或持续按压滑出原部位时立即取消。
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!e.isPrimary) return;
      if (press) {
        if (press.id !== e.pointerId) return;
        if (movedTooFar(e) || (press.holding && hit(e) !== press.area))
          cancel();
        return;
      }
      if (e.pointerType === "mouse") character.lookAt?.(...point(e));
    },
    options,
  );

  // 松开时再次检查命中部位，滑到其他部位视为取消。
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (press?.id === e.pointerId) finish(e);
    },
    options,
  );

  // 鼠标离开画布时回正视线，按压状态单独处理。
  canvas.addEventListener("pointerleave", () => character.lookAt?.(), options);

  // 触摸中断、捕获丢失或窗口失焦时也要结束按压。
  canvas.addEventListener("pointercancel", cancel, options);
  canvas.addEventListener("lostpointercapture", cancel, options);
  window.addEventListener("blur", () => cancel(), options);
  return () => {
    listeners.abort();
    cancel();
    messages.clear();
  };
}
