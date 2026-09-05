import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { UsageData } from "@/lib/types";
import { getUsage } from "@/lib/usage";

/**
 * 骨架占位页：验证 React + Tailwind + shadcn 组件链可用。
 * 真正的用量/图片双视图在步骤 2、3 实现。
 */
export default function App() {
  const [usage, setUsage] = useState<UsageData | null>(null);

  useEffect(() => {
    void getUsage().then(setUsage);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-6 bg-background text-foreground">
      <h1 className="text-4xl font-bold tracking-widest">Waifu Screen</h1>
      <p className="text-muted-foreground">
        {usage
          ? `今日 Tokens（演示数据）：${usage.today.total.toLocaleString()}`
          : "加载中…"}
      </p>
      <Button
        variant="secondary"
        onClick={() => void getUsage().then(setUsage)}
      >
        刷新
      </Button>
    </div>
  );
}
