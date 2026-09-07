import { useEffect, useMemo, useState } from "react";
import { getMediaConfig } from "@/lib/media";
function isVideo(name: string) {
  return /\.(mp4|webm|ogg)$/i.test(name);
}
export function ImageView() {
  // Vite injects these values at build time. Keeping the config immutable avoids
  // changing the media list while a rotation timer is already running.
  const config = useMemo(() => getMediaConfig(), []);
  const media = config.files;
  const [index, setIndex] = useState(0);
  useEffect(() => {
    // App's next-media button communicates through a small local browser event,
    // keeping the media controls independent from the rendered media element.
    const next = () => setIndex((value) => (media.length ? (value + 1) % media.length : 0));
    window.addEventListener("waifu-next", next);
    const timer = window.setInterval(next, config.intervalMs);
    return () => {
      // Remove the listener and timer together so hidden/unmounted views do not rotate.
      window.removeEventListener("waifu-next", next);
      clearInterval(timer);
    };
  }, [media.length]);
  if (!media.length)
    return (
      <div className="media-empty">
        <div className="empty-icon">✦</div>
        <strong>Workspace ready</strong>
        <span>
          Add media to <code>public/images</code>
          <br />
          and list it in <code>.env</code>
        </span>
      </div>
    );
  const source = `${config.basePath}/${media[index]}`;
  return (
    <div className="media-content">
      {isVideo(source) ? (
        <video
          key={source}
          src={source}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setIndex((value) => (value + 1) % media.length)}
        />
      ) : (
        <img
          key={source}
          src={source}
          alt="Workspace media"
          onError={() => setIndex((value) => (value + 1) % media.length)}
        />
      )}
      <div className="media-caption">
        <span>
          {String(index + 1).padStart(2, "0")} / {String(media.length).padStart(2, "0")}
        </span>
        <span>MEDIA WORKSPACE</span>
      </div>
    </div>
  );
}
