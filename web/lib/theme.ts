"use client";

/**
 * Tema claro/escuro.
 *
 * - Sem escolha salva, segue o sistema operacional (e acompanha mudancas dele).
 * - A escolha manual fica em localStorage e vale sobre o sistema.
 * - O tema e aplicado em <html data-theme> por um script inline no <head>
 *   (THEME_INIT_SCRIPT), antes da primeira pintura: sem flash de tema.
 * - Os componentes leem o tema com useTheme(), que devolve null na
 *   renderizacao do servidor e na hidratacao (sem divergencia de HTML).
 */
import { useSyncExternalStore } from "react";

import { DARK_QUERY, THEME_COLOR, THEME_STORAGE_KEY, type Theme } from "./theme-config";

export type { Theme } from "./theme-config";

function storedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/** Cor da barra do navegador conforme o tema em uso (inclusive escolha manual). */
export function syncThemeColorMeta(theme: Theme) {
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", THEME_COLOR[theme]));
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  syncThemeColorMeta(theme);
}

function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const media = window.matchMedia(DARK_QUERY);
  // Sem escolha salva, o tema acompanha o sistema operacional.
  const onSystem = () => {
    if (!storedTheme()) applyTheme(systemTheme());
  };
  // Outra aba mudou a escolha.
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) applyTheme(storedTheme() ?? systemTheme());
  };
  media.addEventListener("change", onSystem);
  window.addEventListener("storage", onStorage);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}

/** Tema atual; null no servidor e durante a hidratacao. */
export function useTheme(): Theme | null {
  return useSyncExternalStore<Theme | null>(subscribe, readTheme, () => null);
}

/** Escolha manual: aplica e guarda (se o navegador permitir). */
export function chooseTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem persistencia: a escolha vale ate recarregar a pagina.
  }
  applyTheme(theme);
}
