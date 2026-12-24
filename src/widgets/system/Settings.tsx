import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { WidgetSettingsProps } from "../core/types";
import { Wave } from "./thumbnails/Wave";
import { Dial } from "./thumbnails/Dial";
import { List } from "./thumbnails/List";
import type { SystemSettings } from "./widget";

const layouts = [
  { layout: "wave", label: "数字与波形", Thumbnail: Wave },
  { layout: "dial", label: "双环仪表", Thumbnail: Dial },
  { layout: "list", label: "四行趋势", Thumbnail: List },
] as const;

export default function Settings({
  value,
  onChange,
}: WidgetSettingsProps<SystemSettings>) {
  return (
    <RadioGroup
      aria-label="监控布局"
      className="grid-cols-3"
      value={value.layout}
      onValueChange={(id) => {
        const choice = layouts.find((item) => item.layout === id);
        if (choice) onChange({ layout: choice.layout });
      }}
    >
      {layouts.map(({ layout, label, Thumbnail }) => (
        <Label
          key={layout}
          className="settings-choice flex-col justify-center gap-2 px-1.5 py-2.5"
        >
          <Thumbnail
            className="w-full max-w-28 rounded-md bg-card text-foreground"
            aria-hidden
          />
          <span className="flex items-center gap-1 text-sm">
            <RadioGroupItem value={layout} />
            {label}
          </span>
        </Label>
      ))}
    </RadioGroup>
  );
}
