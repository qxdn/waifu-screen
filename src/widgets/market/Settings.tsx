import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AutoForm } from "../core/AutoForm";
import type { WidgetSettingsProps } from "../core/types";
import { symbolSchema } from "./quotes";
import type { MarketSettings } from "./widget";

const maxSymbols = 7;

const chartFields = {
  mode: {
    type: "radio",
    label: "图表类型",
    default: "line",
    options: [
      { value: "line", label: "分时折线" },
      { value: "candle", label: "K 线" },
    ],
  },
} as const;

/** 新代码只有添加后才进入草稿，至少保留一个自选项。 */
export default function MarketSettingsForm({
  value: { symbols, mode },
  onChange,
}: WidgetSettingsProps<MarketSettings>) {
  const [entry, setEntry] = useState<string | null>(null);
  const adding = entry !== null;
  const full = symbols.length >= maxSymbols;
  const symbol = entry ? symbolSchema.safeParse(entry).data : undefined;
  const duplicate = !!symbol && symbols.includes(symbol);
  const canAdd = !!symbol && !duplicate && !full;

  function addSymbol(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canAdd) return;
    onChange({ mode, symbols: [...symbols, symbol] });
    setEntry(null);
  }

  return (
    <div className="grid min-w-0">
      <FieldTitle className="mb-2">{chartFields.mode.label}</FieldTitle>
      <AutoForm
        fields={chartFields}
        value={{ mode }}
        onChange={({ mode }) => onChange({ symbols, mode })}
      />
      <FieldTitle className="mt-2 w-full">
        我的自选
        <span className="tabular-nums text-muted-foreground" aria-live="polite">
          {symbols.length} / {maxSymbols}
        </span>
        <Button
          type="button"
          variant="ghost"
          className="ml-auto h-11 text-primary"
          disabled={full}
          aria-expanded={adding}
          onClick={() => setEntry(adding ? null : "")}
        >
          {!full && !adding && <Plus />}
          {full ? "已满" : adding ? "取消添加" : "添加自选"}
        </Button>
      </FieldTitle>
      {adding && (
        <form className="flex gap-2 pb-2" onSubmit={addSymbol}>
          <Input
            autoFocus
            className="h-11"
            aria-label="证券代码"
            placeholder="输入证券代码，如 SH000300"
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
          />
          <Button type="submit" className="h-11" disabled={!canAdd}>
            {duplicate ? "已添加" : "添加"}
          </Button>
        </form>
      )}
      <ul aria-label="自选列表" className="divide-y border-t">
        {symbols.map((item) => (
          <li key={item} className="flex items-center gap-3 text-sm">
            <span className="flex-1 truncate font-medium tabular-nums">
              {item}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 text-muted-foreground hover:text-destructive"
              disabled={symbols.length === 1}
              aria-label={"移除 " + item}
              onClick={() =>
                onChange({ mode, symbols: symbols.filter((s) => s !== item) })
              }
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
