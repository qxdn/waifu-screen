import { useCallback, useEffect, useRef, useState } from "react";
import { Moon, RefreshCw, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageView } from "@/components/ImageView";
import { UsageView } from "@/components/UsageView";
import { getUsage } from "@/lib/usage";
import type { UsageData } from "@/lib/types";

const limits = [
  { name: "Codex", tier: "Plus", used: "0%", weekly: "47%" },
  { name: "Claude", tier: "Pro", used: "4%", weekly: "3%" },
  { name: "OpenCode", tier: "Go", used: "0%", weekly: "100%" },
];
export default function App() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("waifu-theme") === "dark");
  const [now, setNow] = useState(new Date());
  const [view, setView] = useState<"usage" | "image">("usage");
  const touch = useRef<number | null>(null);

  // Theme is persisted so the kiosk keeps the user's preferred appearance after reload.
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("waifu-theme", dark ? "dark" : "light");
  }, [dark]);

  // Fetch immediately on mount, then refresh usage once per minute. The clock has
  // its own interval so a data refresh never controls the visible time.
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setUsage(await getUsage());
    } finally {
      setRefreshing(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    const a = setInterval(() => void refresh(), 60000);
    const b = setInterval(() => setNow(new Date()), 1000);
    return () => {
      // Stop both timers when the dashboard unmounts to prevent stale state updates.
      clearInterval(a);
      clearInterval(b);
    };
  }, [refresh]);
  return (
    <main
      className="dashboard"
      onTouchStart={(e) => {
        // Keep only the horizontal start coordinate; vertical movement is ignored.
        touch.current = e.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        // A 50px threshold filters out ordinary taps and small accidental moves.
        if (
          touch.current !== null &&
          Math.abs((e.changedTouches[0]?.clientX ?? 0) - touch.current) > 50
        )
          setView("image");
        touch.current = null;
      }}
    >
      <aside className="panel left-panel">
        <div className="eyebrow">
          LOCAL OPERATIONS <span className="status-pill">Active</span>
        </div>
        <div className="token-hero">
          <div className="ring">
            <strong>{usage ? Math.round(usage.today.total / 15000) : 0}%</strong>
          </div>
          <div>
            <p className="metric-label">TOKENS TODAY</p>
            <h1>
              {usage ? (usage.today.total / 1e6).toFixed(1) : "0.0"}
              <small>M</small>
            </h1>
            <p className="muted">91% served from cache</p>
          </div>
        </div>
        {usage && <UsageView usage={usage} />}
      </aside>
      <section className="workspace">
        <header className="workspace-header">
          <span className="eyebrow">
            WORKSPACE <i className="live-dot">● Running</i>
          </span>
          <time>{now.toLocaleTimeString()}</time>
        </header>
        <div className="media-stage">
          <ImageView />
        </div>
        <div className="workspace-controls">
          <Button
            variant="outline"
            size="icon-lg"
            title="切换视图"
            aria-label="切换视图"
            onClick={() => setView(view === "usage" ? "image" : "usage")}
          >
            ▤
          </Button>
          <Button
            variant="outline"
            size="icon-lg"
            title="下一张"
            aria-label="下一张"
            onClick={() => window.dispatchEvent(new Event("waifu-next"))}
          >
            ›
          </Button>
          <Button
            variant="outline"
            size="icon-lg"
            title="刷新"
            aria-label="刷新"
            onClick={() => void refresh()}
            disabled={refreshing}
          >
            <RefreshCw className={refreshing ? "spin" : ""} />
          </Button>
          <Button
            variant="outline"
            size="icon-lg"
            title="切换主题"
            aria-label="切换主题"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
        </div>
      </section>
      <aside className="panel right-panel">
        <div className="eyebrow">
          PLAN LIMITS <span className="status-pill">Active</span>
        </div>
        {limits.map((x) => (
          <div className="limit-card" key={x.name}>
            <div className="limit-title">
              <strong>{x.name}</strong>
              <span>{x.tier}</span>
            </div>
            <div className="limit-row">
              <b>{x.used}</b>
              <span>5h</span>
              <em>
                Weekly
                <br />
                <strong>{x.weekly}</strong>
              </em>
            </div>
            <div className="progress">
              <i style={{ width: x.used }} />
            </div>
          </div>
        ))}
        <div className="costs">
          <div className="eyebrow">PROVIDER COSTS</div>
          <div className="cost-row">
            <span>OpenAI</span>
            <b>$0.02</b>
            <b>$0.11</b>
            <b>$9.41</b>
          </div>
          <div className="cost-row">
            <span>DeepSeek</span>
            <b>¥31.57</b>
            <b>¥192.50</b>
            <b>¥381.04</b>
          </div>
        </div>
      </aside>
    </main>
  );
}
