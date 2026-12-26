"use client";
import { useEffect, useState } from "react";
import { CHANGE_EVENT, listEntries } from "@/store/library";

export function useLibrary(store) {
  const [state, setState] = useState({ entries: [], loading: true, error: null });
  useEffect(() => {
    let active = true;
    const load = () =>
      listEntries(store)
        .then((entries) => active && setState({ entries, loading: false, error: null }))
        .catch(() => active && setState({ entries: [], loading: false, error: "Le stockage local est indisponible sur ce navigateur." }));
    load();
    window.addEventListener(CHANGE_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(CHANGE_EVENT, load);
    };
  }, [store]);
  return state;
}
