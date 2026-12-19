/**
 * Constantes do tema e o script inline que o aplica antes da primeira
 * pintura. Separado de lib/theme.ts (hooks de cliente) para poder ser usado
 * no layout, que e um Server Component.
 */
export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "eitanol-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";
/** Cor da barra do navegador em cada tema (= fundo da interface). */
export const THEME_COLOR: Record<Theme, string> = { light: "#F3F5F4", dark: "#0D1316" };

/**
 * Executado inline no <head>. Mantido em ES5 simples e sem dependencias.
 * Se o armazenamento estiver bloqueado, segue o sistema.
 */
export const THEME_INIT_SCRIPT = `(function(){var t=null;try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("${DARK_QUERY}").matches?"dark":"light"}var d=document.documentElement;d.setAttribute("data-theme",t);d.style.colorScheme=t;var c=t==="dark"?"${THEME_COLOR.dark}":"${THEME_COLOR.light}";var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",c)})();`;

