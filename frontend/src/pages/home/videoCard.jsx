// frontend/src/pages/home/videoCard.jsx
import { useState } from "react";
import "./videoCard.css";

const pad = (n) => String(n).padStart(2, "0");

// "PT1H2M38S" -> "1:02:38", "PT53M38S" -> "53:38"
const formatDuration = (iso) => {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || "");
  if (!m) return "";
  const [h, min, s] = [m[1] || 0, m[2] || 0, m[3] || 0].map(Number);
  return h ? `${h}:${pad(min)}:${pad(s)}` : `${min}:${pad(s)}`;
};

const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : "";

// The API sends YouTube's small thumbnail, so ask for the HD one first
const bestThumb = (url = "") => url.replace("/mqdefault.jpg", "/maxresdefault.jpg");

export default function VideoCard({ video }) {
  const [playing, setPlaying] = useState(false);

  const fallback = video.thumbnail || `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
  const label = `${video.live ? "Live now: " : ""}${video.title}`;

  return (
    <article className={`vc ${video.live ? "vc--live" : ""}`}>
      <div className="vc__media">
        {playing ? (
          <iframe
            className="vc__frame"
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={label}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" className="vc__thumb" onClick={() => setPlaying(true)} aria-label={`Play ${label}`}>
            <img
              src={video.live ? fallback : bestThumb(fallback)}
              alt=""
              loading="lazy"
              onLoad={(e) => {
                // YouTube returns a tiny placeholder when no HD version exists
                if (e.currentTarget.naturalWidth <= 120 && e.currentTarget.src !== fallback) {
                  e.currentTarget.src = fallback;
                }
              }}
              onError={(e) => {
                if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
              }}
            />
            <span className="vc__play" aria-hidden="true">▶</span>
            {!video.live && video.duration && (
              <span className="vc__duration">{formatDuration(video.duration)}</span>
            )}
          </button>
        )}

        {video.live && (
          <span className="vc__badge">
            <i className="vc__dot" aria-hidden="true" /> LIVE
          </span>
        )}
      </div>

      <div className="vc__info">
        <h3>{video.title}</h3>
        <small>{video.live ? "Streaming now" : formatDate(video.date)}</small>
      </div>
    </article>
  );
}