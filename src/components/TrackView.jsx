"use client";
import { useEffect } from "react";
import { addRecent } from "@/store/library";

export default function TrackView({ item }) {
  useEffect(() => { addRecent(item).catch(() => {}); }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
