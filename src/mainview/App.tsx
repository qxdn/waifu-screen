import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Settings } from "@/components/Settings";
import { DesktopScreen } from "@/pages/desktop/DesktopScreen";
import { defaultLayout } from "@/pages/desktop/layout";
import { useFullscreen } from "@/stores/useFullscreen";
import { Startup } from "@/pages/startup/Startup";

export default function App() {
  const [started, setStarted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (open || event.repeat || event.defaultPrevented) return;
      if (started && event.ctrlKey && event.key === ",") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") {
        const { isFullScreen, setFullScreen } = useFullscreen.getState();
        if (isFullScreen) void setFullScreen(false);
      }
    }
    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [started, open]);

  if (!started) return <Startup onEnter={() => setStarted(true)} />;

  return (
    <>
      <DesktopScreen
        layout={defaultLayout}
        openSettings={() => setOpen(true)}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <Settings layout={defaultLayout} />
      </Dialog>
    </>
  );
}
