import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  defaultStage,
  resolveStage,
  restoreStage,
  type StageSelection,
} from "./config";
import type { StageConfig } from "./types";

// 舞台选择与界面主题分别保存。
const storageKey = "waifu-screen.stage.v1";
const StageContext = createContext<{
  current: StageSelection;
  /** 忽略无效组合，只保存通过校验的选择。 */
  select(next: StageConfig): void;
} | null>(null);

/** 读取上次选择。存储不可用或内容损坏时使用默认舞台。 */
function initialStage() {
  try {
    return restoreStage(JSON.parse(localStorage.getItem(storageKey) ?? "null"));
  } catch {
    return defaultStage;
  }
}

/** 在舞台和设置面板之间共享当前配置。启动时恢复偏好，切换时只保存通过校验的组合。 */
export function StageProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState(initialStage);
  const sceneId = current.scene.id;
  const characterId = current.character.id;

  /** 保留当前选择，直到收到有效的新组合。 */
  function select(next: StageConfig) {
    if (next.sceneId === sceneId && next.characterId === characterId) return;
    const selection = resolveStage(next);
    if (selection) setCurrent(selection);
  }

  // 只保存当前组合的两个 ID。
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ sceneId, characterId }),
      );
    } catch (error) {
      console.warn("[Stage] 保存舞台偏好失败", error);
    }
  }, [sceneId, characterId]);

  return (
    <StageContext.Provider value={{ current, select }}>
      {children}
    </StageContext.Provider>
  );
}

/** 获取当前舞台配置和切换函数 `select`。在 `StageProvider` 外调用会抛出错误。 */
export function useStage() {
  const value = useContext(StageContext);
  if (!value) throw new Error("useStage must be used within StageProvider");
  return value;
}
