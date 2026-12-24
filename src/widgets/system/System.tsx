import { useEffect, useState } from "react";
import { onSystemSample } from "@/platform/client";
import type { WidgetProps } from "../core/types";
import { appendSample } from "./history";
import { Dial } from "./layouts/Dial";
import { List } from "./layouts/List";
import { Wave } from "./layouts/Wave";
import type { SystemSample } from "./source";
import type { SystemSettings } from "./widget";
import "./system.css";

/** 布局只影响展示。切换时保持同一个订阅和最近一分钟的历史。 */
export default function System({
  settings: { layout },
}: WidgetProps<SystemSettings>) {
  const [history, setHistory] = useState<SystemSample[]>([]);
  useEffect(
    () =>
      onSystemSample((sample) =>
        setHistory((previous) => appendSample(previous, sample)),
      ),
    [],
  );

  switch (layout) {
    case "wave":
      return <Wave history={history} />;
    case "dial":
      return <Dial history={history} />;
    case "list":
      return <List history={history} />;
  }
}
