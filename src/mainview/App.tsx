import { ThemePicker } from "@/components/ThemePicker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function App() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <Card className="w-full max-w-lg gap-5 shadow-lg shadow-foreground/5 [--card-spacing:clamp(1rem,4vw,1.5rem)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl font-bold">
            <span aria-hidden className="h-5 w-1.5 -skew-x-12 bg-boot-mark" />
            界面主题
            <span className="ml-auto text-xs font-bold tracking-widest text-primary italic">
              APPEARANCE
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ThemePicker />
        </CardContent>
      </Card>
    </main>
  );
}
