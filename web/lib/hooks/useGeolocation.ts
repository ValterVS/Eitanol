"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { type GeoResult, type GeoState, requestPosition } from "@/lib/geo/geolocation";

/**
 * Estado da localizacao do navegador.
 *
 * - Nunca pede permissao ao carregar a pagina: o pedido so acontece quando
 *   o usuario aciona locate() (pedido contextual).
 * - Se a permissao ja foi concedida antes, localiza automaticamente (nao ha
 *   pedido ao usuario nesse caso).
 * - Depois de uma recusa, locate() nao volta a chamar o navegador. Se o
 *   usuario liberar o acesso nas configuracoes, a mudanca e detectada pela
 *   Permissions API e a acao volta a ficar disponivel.
 */
export function useGeolocation(onResult: (result: GeoResult) => void) {
  const [state, setState] = useState<GeoState>({ status: "idle" });
  const busy = useRef(false);
  const onResultRef = useRef(onResult);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const run = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState({ status: "requesting" });
    const result = await requestPosition({
      geolocation: "geolocation" in navigator ? navigator.geolocation : undefined,
      isSecureContext: window.isSecureContext,
    });
    busy.current = false;
    setState(result);
    onResultRef.current(result);
  }, []);

  const locate = useCallback(() => {
    if (state.status === "denied") return;
    void run();
  }, [run, state.status]);

  useEffect(() => {
    let permission: PermissionStatus | null = null;
    let cancelled = false;
    const onChange = () => {
      if (!permission) return;
      if (permission.state === "denied") setState({ status: "denied" });
      else setState((current) => (current.status === "denied" ? { status: "idle" } : current));
    };
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((status) => {
        if (cancelled) return;
        permission = status;
        permission.addEventListener("change", onChange);
        if (status.state === "denied") setState({ status: "denied" });
        else if (status.state === "granted") void run();
      })
      .catch(() => {
        /* Sem Permissions API: aguardamos a acao do usuario. */
      });
    return () => {
      cancelled = true;
      permission?.removeEventListener("change", onChange);
    };
  }, [run]);

  return { state, locate };
}
