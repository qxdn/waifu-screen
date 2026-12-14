import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Settings } from "@/components/Settings";
import { DesktopScreen } from "@/desktop/DesktopScreen";
import { useFullscreen } from "@/platform/FullscreenProvider";

export default function App() {
  const [open, setOpen] = useState(false);
  const { isFullScreen, setFullScreen } = useFullscreen();

  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (open || event.repeat || event.defaultPrevented) return;
      if (event.ctrlKey && event.key === ",") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape" && isFullScreen) void setFullScreen(false);
    }
    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  }, [open, isFullScreen, setFullScreen]);

  return (
    <>
      <DesktopScreen openSettings={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen}>
        <Settings />
      </Dialog>
    </>
  );
}
