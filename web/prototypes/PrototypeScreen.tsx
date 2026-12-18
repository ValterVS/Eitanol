"use client";

import type { ProposalId, Theme } from "./brands";
import { ProposalA } from "./ProposalA";
import { ProposalB } from "./ProposalB";
import { ProposalC } from "./ProposalC";
import type { Scene } from "./useProto";

export function PrototypeScreen({ proposal, theme, scene }: { proposal: ProposalId; theme: Theme; scene: Scene }) {
  if (proposal === "b") return <ProposalB theme={theme} scene={scene} />;
  if (proposal === "c") return <ProposalC theme={theme} scene={scene} />;
  return <ProposalA theme={theme} scene={scene} />;
}
