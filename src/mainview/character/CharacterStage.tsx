import { useState } from "react";
import { Button } from "@/components/ui/button";

const source = new URL("./plana.mp4", import.meta.url).href;

export function CharacterStage() {
  const [failed, setFailed] = useState(false);
  return (
    <section
      aria-label="普拉娜"
      className="stage relative grid min-h-0 place-items-center overflow-hidden bg-slate-900 text-white"
    >
      {failed ? (
        <Button variant="secondary" onClick={() => setFailed(false)}>
          重新加载视频
        </Button>
      ) : (
        <video
          src={source}
          muted
          autoPlay
          playsInline
          loop
          disablePictureInPicture
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      <div className="greeting absolute">
        <div className="flex items-center gap-3 font-bold tracking-widest">
          <span>PLANA</span>
          <span className="opacity-60">/</span>普拉娜
        </div>
        <p className="mt-1 font-semibold">老师，欢迎回来。</p>
      </div>
    </section>
  );
}
