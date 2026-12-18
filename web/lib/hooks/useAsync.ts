"use client";

import { useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading"; previous: T | null }
  | { status: "success"; data: T }
  | { status: "error"; error: unknown; previous: T | null };

/**
 * Executa load() sempre que key muda, cancelando a requisicao anterior.
 * O estado de carregamento e derivado (resultado.key !== key), sem setState
 * sincrono dentro do efeito. key = null desativa a carga.
 */
export function useAsync<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>): AsyncState<T> {
  const [result, setResult] = useState<{ key: string; data?: T; error?: unknown } | null>(null);
  const [lastData, setLastData] = useState<T | null>(null);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setResult({ key, data });
        setLastData(data);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({ key, error });
      },
    );
    return () => controller.abort();
    // load muda a cada render; key descreve completamente a requisicao.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (key === null) return { status: "idle" };
  if (!result || result.key !== key) return { status: "loading", previous: lastData };
  if ("error" in result && result.error !== undefined) return { status: "error", error: result.error, previous: lastData };
  return { status: "success", data: result.data as T };
}
