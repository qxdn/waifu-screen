import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { defaultTheme, isTheme, themes } from "@/theme/theme";
import { useTheme } from "@/theme/ThemeProvider";

export function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="grid gap-4">
      <RadioGroup
        aria-label="界面主题"
        value={theme}
        onValueChange={(value) => {
          if (isTheme(value)) setTheme(value);
        }}
        className="gap-3"
      >
        {themes.map(({ id, name, english }) => (
          <Label
            key={id}
            htmlFor={id}
            className="flex min-h-16 cursor-pointer gap-3 rounded-xl border px-4 hover:bg-muted has-[[aria-checked=true]]:border-primary has-[[aria-checked=true]]:bg-accent"
          >
            <RadioGroupItem id={id} value={id} />
            <span data-theme={id} className="flex -space-x-1" aria-hidden>
              <span className="size-5 rounded-full bg-primary" />
              <span className="size-5 rounded-full bg-boot-mark" />
            </span>
            <span className="font-semibold">{name}</span>
            <span className="text-muted-foreground">{english}</span>
            {theme === id && (
              <span
                aria-hidden
                className="ml-auto flex items-center gap-1 text-xs text-primary"
              >
                <Check className="size-4" />
                已选
              </span>
            )}
          </Label>
        ))}
      </RadioGroup>
      <Button
        className="min-h-11 justify-self-end"
        onClick={() => setTheme(defaultTheme)}
      >
        <RotateCcw aria-hidden />
        恢复默认
      </Button>
    </div>
  );
}
