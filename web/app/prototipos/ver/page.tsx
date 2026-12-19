import { PrototypeScreen } from "@/prototypes/PrototypeScreen";

// Um prototipo em tela cheia: /prototipos/ver?p=a|b|c|d&t=light|dark&s=list|details|empty
// Sem "t", a proposta D segue o sistema operacional (ou a escolha salva).
export default async function PrototypeViewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const one = (key: string) => (Array.isArray(params[key]) ? params[key][0] : params[key]);
  const p = one("p");
  const proposal = p === "b" || p === "c" || p === "d" ? p : "a";
  const t = one("t");
  const theme = t === "dark" || t === "light" ? t : null;
  const s = one("s");
  const scene = s === "details" || s === "empty" ? s : "list";
  return <PrototypeScreen proposal={proposal} theme={theme} scene={scene} />;
}
