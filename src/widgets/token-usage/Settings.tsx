import { FieldTitle } from "@/components/ui/field";
import { AutoForm } from "../core/AutoForm";
import type { WidgetSettingsProps } from "../core/types";
import { agents, agentNames, defaultAgents, type Agent } from "./source";
import type { UsageSettings } from "./widget";

const fields = {
  layout: {
    type: "radio",
    label: "用量布局",
    default: "trend",
    options: [
      { value: "trend", label: "每日趋势" },
      { value: "breakdown", label: "用量构成" },
    ],
  },
  cost: { type: "switch", label: "显示 API 等价估算（美元）", default: false },
} as const;

const otherAgents = agents.filter((id) => !defaultAgents.includes(id));

export default function UsageSettingsForm({
  value,
  onChange,
}: WidgetSettingsProps<UsageSettings>) {
  const selected = value.agents;
  function choices(ids: Agent[]) {
    return (
      <div className="grid grid-cols-2 gap-2 @sm/status-row:grid-cols-3">
        {ids.map((id) => (
          <label
            key={id}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-2 text-sm font-medium has-checked:border-primary has-checked:bg-accent has-checked:text-primary"
          >
            <input
              type="checkbox"
              className="size-4 shrink-0 accent-primary"
              checked={selected.includes(id)}
              onChange={(event) =>
                onChange({
                  ...value,
                  agents: event.target.checked
                    ? [...selected, id]
                    : selected.filter((s) => s !== id),
                })
              }
            />
            {agentNames[id]}
          </label>
        ))}
      </div>
    );
  }
  return (
    <div className="grid min-w-0 gap-2">
      <FieldTitle className="w-full">
        Harness
        <span className="ml-auto text-muted-foreground" aria-live="polite">
          {selected.length
            ? "已选 " + selected.length + " 个"
            : "未选择，统计已停止"}
        </span>
      </FieldTitle>
      {choices(defaultAgents)}
      <details
        open={selected.some((id) => otherAgents.includes(id)) || undefined}
      >
        <summary className="cursor-pointer py-2 text-sm text-muted-foreground">
          其他 Harness
        </summary>
        {choices(otherAgents)}
      </details>
      <FieldTitle>{fields.layout.label}</FieldTitle>
      <AutoForm
        fields={fields}
        value={{ layout: value.layout, cost: value.cost }}
        onChange={(next) => onChange({ ...next, agents: selected })}
      />
    </div>
  );
}
