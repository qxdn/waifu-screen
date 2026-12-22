import { Check, Palette, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { defaultTheme, isTheme, themes } from "@/theme/theme";
import { useTheme } from "@/stores/useTheme";

/** 切换及恢复主题立即生效，不改变当前角色和场景。 */
export function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <section className="grid min-w-0 gap-2">
      <div className="flex items-center justify-between">
        <h3 className="settings-heading">
          <Palette className="size-5 text-primary" aria-hidden />
          界面主题
        </h3>
        <Button
          variant="ghost"
          className="-my-2 min-h-11 text-primary"
          onClick={() => setTheme(defaultTheme)}
        >
          <RotateCcw aria-hidden />
          恢复默认
        </Button>
      </div>
      <RadioGroup
        aria-label="界面主题"
        value={theme}
        onValueChange={(value) => {
          if (isTheme(value)) setTheme(value);
        }}
        className="grid-cols-2 gap-3"
      >
        {themes.map(({ id, name, english }) => (
          <Label
            key={id}
            className="settings-choice theme-choice gap-1"
            data-theme={id}
          >
            <RadioGroupItem value={id} className="sr-only absolute" />
            <span className="flex -space-x-2" aria-hidden>
              <span className="size-6 rounded-full bg-primary ring-2 ring-white" />
              <span className="size-6 rounded-full bg-boot-mark ring-2 ring-white" />
            </span>
            <span className="grid gap-1 text-base leading-tight font-bold text-foreground">
              {name}
              <span className="text-xs font-semibold tracking-wider text-primary uppercase [@media(max-height:460px)]:hidden">
                {english}
              </span>
            </span>
            {theme === id && (
              <Check aria-hidden className="choice-check" strokeWidth={3} />
            )}
          </Label>
        ))}
      </RadioGroup>
    </section>
  );
}
