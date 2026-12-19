"use client";

// Pagina comparativa das propostas (A, B, C e a consolidada D). Visual neutro de proposito: e uma
// ferramenta de avaliacao, nao uma quarta proposta.
import { useCallback, useRef, useState } from "react";
import { BRANDS, D_GREEN, Logo, SymbolA, SymbolB, SymbolC, SymbolD, type ProposalId, type Theme } from "./brands";
import { Icon, type IconName } from "./icons";
import type { SceneD as Scene } from "./ProposalD";

type Mode = "compare" | ProposalId | "brands";
type Device = "mobile" | "desktop";

const DEVICE_SIZE: Record<Device, { w: number; h: number }> = {
  mobile: { w: 390, h: 844 },
  desktop: { w: 1440, h: 900 },
};

const ICON_SAMPLE: IconName[] = ["pump", "nozzle", "drop", "car", "gauge", "pin", "straight", "savings", "refresh", "star"];

function useWidth() {
  const [width, setWidth] = useState(0);
  const observer = useRef<ResizeObserver | null>(null);
  // Ref por callback: o elemento medido muda quando o modo muda.
  const ref = useCallback((el: HTMLDivElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    observer.current = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.current.observe(el);
  }, []);
  return [ref, width] as const;
}

function Frame({ proposal, theme, scene, device, maxWidth }: { proposal: ProposalId; theme: Theme; scene: Scene; device: Device; maxWidth: number }) {
  const { w, h } = DEVICE_SIZE[device];
  const scale = Math.min(1, maxWidth / w);
  const src = `/prototipos/ver?p=${proposal}&t=${theme}&s=${scene}`;
  return (
    <div style={{ width: w * scale, height: h * scale }} className="overflow-hidden rounded-[14px] bg-neutral-300 ring-1 ring-black/15">
      {maxWidth > 0 && (
        <iframe
          key={src + device}
          src={src}
          title={`Proposta ${BRANDS[proposal].letter}, ${theme === "dark" ? "tema escuro" : "tema claro"}, ${scene === "details" ? "detalhes do posto" : scene === "empty" ? "sem resultados" : "lista de postos"}`}
          width={w}
          height={h}
          style={{ transform: `scale(${scale})`, transformOrigin: "0 0", border: 0 }}
        />
      )}
    </div>
  );
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-lg bg-neutral-200 p-0.5 text-[14px]">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === value}
          onClick={() => onChange(v)}
          className={`h-9 rounded-md px-3 font-medium ${v === value ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600 hover:text-neutral-900"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Swatches({ id, theme }: { id: ProposalId; theme: Theme }) {
  return (
    <ul className="grid grid-cols-3 gap-2">
      {BRANDS[id].themes[theme].swatches.map(([name, hex]) => (
        <li key={name} className="text-[12px]">
          <span className="block h-10 rounded-md ring-1 ring-black/10" style={{ background: hex }} />
          <span className="mt-1 block font-medium text-neutral-800">{name}</span>
          <span className="block font-mono text-neutral-500">{hex}</span>
        </li>
      ))}
    </ul>
  );
}

function BrandPanel({ id, theme }: { id: ProposalId; theme: Theme }) {
  const brand = BRANDS[id];
  const tokens = brand.themes[theme].vars;
  const ink = tokens.ink;
  const bg = tokens.surface;
  return (
    <div className="space-y-6">
      <div className="rounded-xl p-5" style={{ background: bg, color: ink }}>
        <Logo id={id} theme={theme} size={44} />
      </div>
      <div>
        <h2 className="text-[20px] font-bold text-neutral-900">
          Proposta {brand.letter}: {brand.name}
        </h2>
        <p className="mt-1 text-[15px] text-neutral-700">{brand.concept}</p>
      </div>
      <section>
        <h3 className="mb-2 text-[14px] font-semibold text-neutral-900">Cores, tema {theme === "dark" ? "escuro" : "claro"}</h3>
        <Swatches id={id} theme={theme} />
      </section>
      <section>
        <h3 className="mb-2 text-[14px] font-semibold text-neutral-900">Tipografia</h3>
        <p className="text-[14px] text-neutral-700">{brand.typeface}</p>
        <p className="mt-1 text-[30px] leading-tight text-neutral-900" style={{ fontFamily: brand.displayVar, fontWeight: 700 }}>
          <span className={id === "c" ? "font-wide" : ""}>Gasolina 6,190</span>
        </p>
      </section>
      <section>
        <h3 className="mb-2 text-[14px] font-semibold text-neutral-900">Ícones</h3>
        <div className="flex flex-wrap gap-3 text-neutral-900">
          {ICON_SAMPLE.map((name) => (
            <Icon key={name} name={name} variant={id} size={26} />
          ))}
        </div>
      </section>
      {id === "d" && <LogoVariantsD />}
      <section>
        <h3 className="mb-2 text-[14px] font-semibold text-neutral-900">Por que assim</h3>
        <ul className="list-disc space-y-1.5 pl-5 text-[14px] text-neutral-700">
          {brand.rationale.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Variacoes da marca D: horizontal (claro/escuro), monocromatica, favicon, app e avatar. */
function LogoVariantsD() {
  const light = BRANDS.d.themes.light.vars;
  const dark = BRANDS.d.themes.dark.vars;
  return (
    <section>
      <h3 className="mb-2 text-[14px] font-semibold text-neutral-900">Logotipo e variações</h3>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid h-24 place-items-center rounded-lg ring-1 ring-black/10" style={{ background: light.surface, color: light.ink }}>
          <Logo id="d" theme="light" size={36} />
        </div>
        <div className="grid h-24 place-items-center rounded-lg" style={{ background: dark.bg, color: dark.ink }}>
          <Logo id="d" theme="dark" size={36} />
        </div>
        <div className="grid h-24 place-items-center rounded-lg ring-1 ring-black/10" style={{ background: "#FFFFFF", color: light.ink }}>
          <span className="inline-flex items-center gap-2" style={{ ["--d-hole" as string]: "#FFFFFF" }}>
            <SymbolD size={36} tile={false} />
            <span style={{ fontFamily: "var(--font-urbanist)", fontSize: 24, fontWeight: 800, letterSpacing: "-0.025em" }}>EiTanol</span>
          </span>
        </div>
        <div className="grid h-24 place-items-center rounded-lg" style={{ background: D_GREEN, color: "#FFFFFF" }}>
          <span className="inline-flex items-center gap-2" style={{ ["--d-hole" as string]: D_GREEN }}>
            <SymbolD size={36} tile={false} />
            <span style={{ fontFamily: "var(--font-urbanist)", fontSize: 24, fontWeight: 800, letterSpacing: "-0.025em" }}>EiTanol</span>
          </span>
        </div>
      </div>
      <p className="mt-1.5 text-[12px] text-neutral-500">Horizontal no claro e no escuro; monocromática sobre branco e sobre o verde da marca.</p>
      <div className="mt-3 flex items-end gap-4">
        {[16, 32].map((px) => (
          <figure key={px} className="text-center text-[11px] text-neutral-500">
            <span className="grid h-10 w-10 place-items-center rounded bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/prototipos/d-favicon.svg" width={px} height={px} alt="" />
            </span>
            Favicon {px}
          </figure>
        ))}
        <figure className="text-center text-[11px] text-neutral-500">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/prototipos/d-app-icon.svg" width={80} height={80} alt="" className="rounded-[22px]" />
          App
        </figure>
        <figure className="text-center text-[11px] text-neutral-500">
          <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-full" style={{ background: D_GREEN }}>
            <SymbolD size={64} />
          </span>
          Avatar
        </figure>
      </div>
    </section>
  );
}

function SymbolFor({ id, size, dark }: { id: ProposalId; size: number; dark: boolean }) {
  if (id === "d") return <SymbolD size={size} compact={size <= 20} color={dark ? "#0E8F5A" : D_GREEN} />;
  if (id === "a") return <SymbolA size={size} />;
  if (id === "b") return <SymbolB size={size} color={dark ? "#3CD59A" : "#0C9A63"} />;
  return <SymbolC size={size} light={!dark} />;
}

function BrandsSheet() {
  return (
    <div className="grid gap-6 lg:grid-cols-2 2xl:grid-cols-4">
      {(["d", "a", "b", "c"] as ProposalId[]).map((id) => {
        const brand = BRANDS[id];
        const light = brand.themes.light.vars;
        const dark = brand.themes.dark.vars;
        return (
          <section key={id} className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/10">
            <h2 className="px-5 pt-4 text-[16px] font-bold text-neutral-900">
              {brand.letter}. {brand.name}
            </h2>
            <div className="grid grid-cols-2">
              <div className="grid h-32 place-items-center" style={{ background: light.surface, color: light.ink }}>
                <Logo id={id} theme="light" size={38} />
              </div>
              <div className="grid h-32 place-items-center" style={{ background: dark.bg, color: dark.ink }}>
                <Logo id={id} theme="dark" size={38} />
              </div>
            </div>
            <div className="space-y-3 p-5">
              <p className="text-[13px] font-semibold text-neutral-800">Favicon, ícone de app e avatar</p>
              <div className="flex items-end gap-4">
                <figure className="text-center text-[11px] text-neutral-500">
                  <span className="grid h-10 w-10 place-items-center rounded bg-neutral-100">
                    <SymbolFor id={id} size={16} dark={false} />
                  </span>
                  16 px
                </figure>
                <figure className="text-center text-[11px] text-neutral-500">
                  <span className="grid h-10 w-10 place-items-center rounded bg-neutral-100">
                    <SymbolFor id={id} size={32} dark={false} />
                  </span>
                  32 px
                </figure>
                <figure className="text-center text-[11px] text-neutral-500">
                  <span
                    className="grid h-20 w-20 place-items-center overflow-hidden rounded-[22px]"
                    style={{ background: id === "a" ? "#00663A" : id === "d" ? D_GREEN : id === "b" ? dark.bg : dark.surface }}
                  >
                    <SymbolFor id={id} size={id === "a" || id === "d" ? 80 : 60} dark />
                  </span>
                  App
                </figure>
                <figure className="text-center text-[11px] text-neutral-500">
                  <span className="grid h-20 w-20 place-items-center overflow-hidden rounded-full" style={{ background: light.bg }}>
                    <SymbolFor id={id} size={52} dark={false} />
                  </span>
                  Avatar
                </figure>
              </div>
              <p className="pt-2 text-[13px] font-semibold text-neutral-800">Claro</p>
              <Swatches id={id} theme="light" />
              <p className="pt-2 text-[13px] font-semibold text-neutral-800">Escuro</p>
              <Swatches id={id} theme="dark" />
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function Comparator() {
  const [mode, setMode] = useState<Mode>("d");
  const [theme, setTheme] = useState<Theme>("light");
  const [device, setDevice] = useState<Device>("mobile");
  const [scene, setScene] = useState<Scene>("list");
  const [stageRef, stageWidth] = useWidth();

  const frameWidth =
    mode === "compare" ? (device === "mobile" ? Math.min(390, (stageWidth - 72) / 4) : stageWidth) : device === "mobile" ? 390 : stageWidth;

  return (
    <div className="min-h-dvh bg-neutral-100 text-neutral-900" style={{ fontFamily: "var(--font-dm-sans), system-ui, sans-serif" }}>
      <header className="sticky top-0 z-10 border-b border-black/10 bg-white/95">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-6 gap-y-3 px-6 py-3">
          <div>
            <h1 className="text-[17px] font-bold">EiTanol: identidade visual</h1>
            <p className="text-[13px] text-neutral-600">
              D é a direção consolidada, em avaliação. Protótipos com postos e preços fictícios; nada foi aplicado ao app.
            </p>
          </div>
          <nav aria-label="Propostas" className="flex flex-wrap gap-1">
            {(
              [
                ["d", "D. Smart Fuel Mobility"],
                ["compare", "Lado a lado"],
                ["a", "A. Automotive Utility"],
                ["b", "B. Smart Mobility"],
                ["c", "C. Fuel Intelligence"],
                ["brands", "Marcas e cores"],
              ] as [Mode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                aria-current={mode === m ? "page" : undefined}
                onClick={() => setMode(m)}
                className={`h-9 rounded-full px-4 text-[14px] font-medium ${mode === m ? "bg-neutral-900 text-white" : "text-neutral-700 hover:bg-neutral-200"}`}
              >
                {label}
              </button>
            ))}
          </nav>
          {mode !== "brands" && (
            <div className="flex flex-wrap gap-2">
              <Segmented label="Tema" value={theme} onChange={setTheme} options={[["light", "Claro"], ["dark", "Escuro"]]} />
              <Segmented label="Dispositivo" value={device} onChange={setDevice} options={[["mobile", "Celular"], ["desktop", "Computador"]]} />
              <Segmented
                label="Cena"
                value={scene}
                onChange={setScene}
                options={
                  mode === "d"
                    ? [
                        ["list", "Lista"],
                        ["details", "Detalhes"],
                        ["empty", "Sem resultados"],
                      ]
                    : [
                        ["list", "Lista"],
                        ["details", "Detalhes"],
                      ]
                }
              />
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] p-6">
        {mode === "brands" ? (
          <BrandsSheet />
        ) : mode === "compare" ? (
          <div ref={stageRef} className={device === "mobile" ? "flex justify-between gap-6" : "space-y-8"}>
            {(["d", "a", "b", "c"] as ProposalId[]).map((id) => (
              <section key={id} aria-label={`Proposta ${BRANDS[id].letter}`}>
                <h2 className="mb-2 flex items-center justify-between text-[15px] font-semibold">
                  {BRANDS[id].letter}. {BRANDS[id].name}
                  <a className="text-[13px] font-medium text-neutral-600 underline" href={`/prototipos/ver?p=${id}&t=${theme}&s=${scene}`} target="_blank">
                    Abrir em tela cheia
                  </a>
                </h2>
                <Frame proposal={id} theme={theme} scene={scene} device={device} maxWidth={frameWidth} />
              </section>
            ))}
          </div>
        ) : (
          <div className={device === "mobile" ? "grid gap-8 lg:grid-cols-[auto_1fr]" : "space-y-8"}>
            <div ref={stageRef}>
              <Frame proposal={mode} theme={theme} scene={scene} device={device} maxWidth={frameWidth} />
              <a
                className="mt-2 inline-block text-[13px] font-medium text-neutral-600 underline"
                href={`/prototipos/ver?p=${mode}&t=${theme}&s=${scene}`}
                target="_blank"
              >
                Abrir em tela cheia
              </a>
            </div>
            <div className="max-w-xl">
              <BrandPanel id={mode} theme={theme} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
