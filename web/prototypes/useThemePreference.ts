"use client";

// Tema da proposta D: comeca pela preferencia do sistema operacional, a
// escolha manual vale sobre ela e fica salva no navegador. Um tema vindo
// da URL (?t=) e usado pela pagina comparativa e pelas capturas.
import { useCallback, useSyncExternalStore } from "react";
import type { Theme } from "./brands";

const KEY = "eitanol-proto-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const EVENT = "eitanol-proto-theme";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readStored(): Theme | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null; // armazenamento bloqueado: segue o sistema
  }
}

/** Escolha manual feita nesta pagina: vale ate sobre o tema da URL. */
let sessionChoice: Theme | null = null;

export function useThemePreference(forced: Theme | null) {
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    () => sessionChoice ?? forced ?? readStored() ?? (window.matchMedia(DARK_QUERY).matches ? "dark" : "light"),
    () => forced ?? "light",
  );
  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    sessionChoice = next;
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // sem persistencia: a escolha vale so nesta aba
    }
    window.dispatchEvent(new Event(EVENT));
  }, [theme]);
  return { theme, toggle };
}
