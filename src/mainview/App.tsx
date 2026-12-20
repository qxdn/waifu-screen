import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Settings } from "@/components/Settings";
import { DesktopScreen } from "@/pages/desktop/DesktopScreen";
import { useFullscreen } from "@/platform/FullscreenProvider";
import { Startup } from "@/pages/startup/Startup";

export default function App() {
  const [started, setStarted] = useState(false);
  const [open, setOpen] = useState(false);
  const { isFullScreen, setFullScreen } = useFullscreen();

  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (open || event.repeat || event.defaultPrevented) return;
      if (started && event.ctrlKey && event.key === ",") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape" && isFullScreen) void setFullScreen(false);
    }
    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [started, open, isFullScreen, setFullScreen]);

  if (!started) return <Startup onEnter={() => setStarted(true)} />;

  return (
    <>
      <DesktopScreen openSettings={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen}>
        <Settings />
      </Dialog>
    </>
  );
}
