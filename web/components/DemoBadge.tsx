import { Icon } from "./Icons";

/** Identificacao do ambiente/posto de demonstracao. Texto curto + explicacao para leitores de tela. */
export function DemoBadge({ text = "Dados fictícios", detail, testId }: { text?: string; detail: string; testId?: string }) {
  return (
    <p
      role="note"
      data-testid={testId}
      title={detail}
      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-surface-2 px-2 py-1 text-[12.5px] leading-4 font-semibold text-muted"
    >
      <Icon name="info" size={14} />
      {text}
      <span className="sr-only">: {detail}</span>
    </p>
  );
}
