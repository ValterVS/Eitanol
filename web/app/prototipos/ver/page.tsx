import { PrototypeScreen } from "@/prototypes/PrototypeScreen";

// Um prototipo em tela cheia: /prototipos/ver?p=a|b|c&t=light|dark&s=list|details
export default async function PrototypeViewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const one = (key: string) => (Array.isArray(params[key]) ? params[key][0] : params[key]);
  const proposal = one("p") === "b" ? "b" : one("p") === "c" ? "c" : "a";
  const theme = one("t") === "dark" ? "dark" : "light";
  const scene = one("s") === "details" ? "details" : "list";
  return <PrototypeScreen proposal={proposal} theme={theme} scene={scene} />;
}
