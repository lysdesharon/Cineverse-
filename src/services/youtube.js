import { getJson } from "@/lib/http";
import { stripHtml } from "@/lib/format";

// playlistItems/videos coûtent 1 unité de quota, contre 100 pour search.list
const BASE = "https://www.googleapis.com/youtube/v3";

export const isYoutubeConfigured = () => Boolean(process.env.YOUTUBE_API_KEY);

const youtube = (path, params) =>
  getJson(`${BASE}/${path}?${new URLSearchParams({ ...params, key: process.env.YOUTUBE_API_KEY })}`, {
    source: "YouTube",
  });

const channels = (value, fallback) => (value || fallback).split(",").map((s) => s.trim()).filter(Boolean);

function toItem(video) {
  const { snippet } = video;
  return {
    id: `yt-${video.id}`,
    videoId: video.id,
    title: snippet.title,
    year: Number(snippet.publishedAt?.slice(0, 4)) || null,
    overview: stripHtml(snippet.description).slice(0, 700),
    poster: snippet.thumbnails?.high?.url ?? snippet.thumbnails?.medium?.url ?? null,
    wide: true,
    creator: snippet.channelTitle,
    kind: "video",
    source: "YouTube",
  };
}

const embeddable = (video) => video.status?.embeddable && video.status?.privacyStatus === "public";

async function videosByIds(ids) {
  if (!ids.length) return [];
  const json = await youtube("videos", { part: "snippet,status", id: ids.join(",") });
  return (json.items ?? []).filter(embeddable).map(toItem);
}

async function channelUploads(handle) {
  const channel = await youtube("channels", { part: "contentDetails", forHandle: handle });
  const playlistId = channel.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!playlistId) return [];
  const playlist = await youtube("playlistItems", { part: "contentDetails", playlistId, maxResults: "16" });
  return videosByIds((playlist.items ?? []).map((i) => i.contentDetails.videoId));
}

async function rows(handles) {
  if (!isYoutubeConfigured()) return [];
  const results = await Promise.allSettled(handles.map(channelUploads));
  if (results.length && results.every((r) => r.status === "rejected")) throw results[0].reason;
  return results
    .filter((r) => r.status === "fulfilled" && r.value.length)
    .map((r) => ({ title: r.value[0].creator, items: r.value }));
}

export const documentaryRows = () => rows(channels(process.env.YOUTUBE_DOC_CHANNELS, "@DWDocumentary,@arte"));
export const sportRows = () => rows(channels(process.env.YOUTUBE_SPORT_CHANNELS, "@FIFA,@Olympics"));

export async function getVideo(videoId) {
  if (!isYoutubeConfigured()) return null;
  return (await videosByIds([videoId]))[0] ?? null;
}
