"use client";

import { useCallback, useState } from "react";
import { DETAILS_STATION_ID, type Fuel } from "./data";

export type Scene = "list" | "details";

/** Estado comum dos prototipos: combustivel, posto selecionado e cena. */
export function useProto(scene: Scene) {
  const [fuel, setFuel] = useState<Fuel>("GASOLINE_REGULAR");
  const [selectedId, setSelectedId] = useState<string | null>(scene === "details" ? DETAILS_STATION_ID : null);
  const select = useCallback((id: string) => setSelectedId(id), []);
  const back = useCallback(() => setSelectedId(null), []);
  return { fuel, setFuel, selectedId, select, back };
}
