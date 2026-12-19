"use client";

import type { ProposalId, Theme } from "./brands";
import { ProposalA } from "./ProposalA";
import { ProposalB } from "./ProposalB";
import { ProposalC } from "./ProposalC";
import { ProposalD, type SceneD } from "./ProposalD";

/** theme null: so a D resolve sozinha (sistema operacional ou escolha salva). */
export function PrototypeScreen({ proposal, theme, scene }: { proposal: ProposalId; theme: Theme | null; scene: SceneD }) {
  if (proposal === "d") return <ProposalD theme={theme} scene={scene} />;
  const fixed = theme ?? "light";
  const base = scene === "details" ? "details" : "list";
  if (proposal === "b") return <ProposalB theme={fixed} scene={base} />;
  if (proposal === "c") return <ProposalC theme={fixed} scene={base} />;
  return <ProposalA theme={fixed} scene={base} />;
}
