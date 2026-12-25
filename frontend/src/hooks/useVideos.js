// frontend/src/hooks/useVideos.js
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL; // e.g. https://msofreinxb.execute-api.us-east-1.amazonaws.com
const LIVE_REFRESH_MS = 2 * 60 * 1000; // look for a live stream every 2 minutes

/* ---------- Helpers ---------- */

// "Stones to Sight I Rev. Denny Sam I Gilgal AG Worship Centre I Bangalore" -> "Stones to Sight"
const cleanTitle = (raw = "") => {
  const parts = raw.split(/\s+[I|]\s+/);
  return parts.length >= 4 ? parts.slice(0, -3).join(" I ") : raw;
};

// "youtube#abc123" -> "abc123"
const videoIdOf = (item) =>
  String(item.platformId || item.videoId || item.id || "").replace(/^youtube#/, "");

const toList = (json) => {
  if (Array.isArray(json)) return json;
  const inner = json?.data ?? json?.items ?? json?.liveStreams ?? json;
  return Array.isArray(inner) ? inner : inner ? [inner] : [];
};

// A stream counts as live when the API says so
const isLive = (item) => {
  const flag = String(item?.status ?? item?.liveBroadcastContent ?? item?.broadcastStatus ?? "").toLowerCase();
  return item?.isLive === true || flag === "live";
};

const toVideo = (item, live = false) => {
  const id = videoIdOf(item);
  return {
    id,
    title: cleanTitle(item.title),
    thumbnail: item.thumbnail || "",
    date: item.publishedAt || item.date || item.actualStartTime || "",
    duration: item.duration || "",
    videoUrl: item.contentUrl || item.videoUrl || `https://www.youtube.com/watch?v=${id}`,
    live,
  };
};

/* ---------- Latest sermons ---------- */
export function useLatestSermons(limit = 4) {
  const [state, setState] = useState({ sermons: [], status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/public/playlists/sermons?limit=${limit}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((json) => setState({ sermons: toList(json).map((i) => toVideo(i)), status: "ready" }))
      .catch((err) => {
        if (err.name !== "AbortError") setState({ sermons: [], status: "error" });
      });

    return () => controller.abort();
  }, [limit]);

  return state;
}

/* ---------- Live stream (null when nothing is live) ---------- */
export function useLiveStream() {
  const [live, setLive] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let controller;

    const check = async () => {
      if (document.hidden) return; // don't poll in background tabs
      controller?.abort();
      controller = new AbortController();

      try {
        const res = await fetch(`${API_URL}/public/live-streams`, { signal: controller.signal });
        if (!res.ok) throw new Error("No live endpoint");

        const current = toList(await res.json()).find(isLive);
        if (!cancelled) setLive(current ? toVideo(current, true) : null);
      } catch (err) {
        // No live stream, or the endpoint isn't available yet: just show the normal list
        if (err.name !== "AbortError" && !cancelled) setLive(null);
      }
    };

    check();
    const timer = setInterval(check, LIVE_REFRESH_MS);
    document.addEventListener("visibilitychange", check);

    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      controller?.abort();
    };
  }, []);

  return live;
}