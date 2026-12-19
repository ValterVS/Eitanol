"use client";

import { useEffect } from "react";
import { chooseTheme, syncThemeColorMeta, useTheme } from "@/lib/theme";
import { Icon } from "./Icons";

/**
 * Alterna o tema. Antes da hidratacao o tema ainda nao e conhecido pelo
 * React (null): o icone certo vem do CSS (atributo do html), sem divergir do HTML
 * do servidor.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const dark = theme === "dark";
  // As metas theme-color podem chegar depois do script de tema: ajusta aqui.
  useEffect(() => {
    if (theme) syncThemeColorMeta(theme);
  }, [theme]);
  const label = theme === null ? "Alternar tema" : dark ? "Usar tema claro" : "Usar tema escuro";
  return (
    <button
      type="button"
      onClick={() => chooseTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={`grid shrink-0 place-items-center text-ink ${className}`}
    >
      {/* O icone mostra o tema de destino: lua no claro, sol no escuro. */}
      <Icon name="moon" className="theme-icon-moon" />
      <Icon name="sun" className="theme-icon-sun" />
    </button>
  );
}
