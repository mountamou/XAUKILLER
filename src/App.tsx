import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AnalysisTab from "./components/AnalysisTab";
import SignalTab from "./components/SignalTab";
import SessionsTab from "./components/SessionsTab";
import ToolsTab from "./components/ToolsTab";
import { IconBolt, IconCalc, IconIngot, IconLayers, IconRadar, PriceSpark, Toast } from "./components/ui";
import {
  fmt,
  generateSignal,
  isActiveBlock,
  nowUTCHours,
  SCAN_STEPS,
  SESSIONS,
  signalToText,
  upcomingEvents,
} from "./lib/engine";

type Tab = "signal" | "analyse" | "sessions" | "outils";

const TABS: { id: Tab; label: string; icon: (p: { size?: number; className?: string }) => React.ReactNode }[] = [
  { id: "signal", label: "Signal", icon: (p) => <IconBolt {...p} /> },
  { id: "analyse", label: "Analyse", icon: (p) => <IconLayers {...p} /> },
  { id: "sessions", label: "Sessions", icon: (p) => <IconRadar {...p} /> },
  { id: "outils", label: "Outils", icon: (p) => <IconCalc {...p} /> },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("signal");
  const [signal, setSignal] = useState(() => generateSignal((Math.floor(Date.now() / 3600000) ^ 0x51ab) >>> 0));

  // ── ticker simulé ──
  const [price, setPrice] = useState(signal.price);
  const [ticks, setTicks] = useState<number[]>([signal.price]);
  const [dir, setDir] = useState<"up" | "down">("up");
  const sessionOpen = useRef(signal.price);

  useEffect(() => {
    const id = setInterval(() => {
      setPrice((p) => {
        const next = Math.round((p + (Math.random() - 0.48) * 1.6) * 100) / 100;
        setDir(next >= p ? "up" : "down");
        setTicks((t) => [...t.slice(-27), next]);
        return next;
      });
    }, 1400);
    return () => clearInterval(id);
  }, []);

  // ── horloge marchés ──
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const events = useMemo(() => upcomingEvents(new Date()), []);
  const activeSession = SESSIONS.find((s) => isActiveBlock(s, nowUTCHours(now)));

  // ── scan d'actualisation ──
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const refresh = useCallback(() => {
    if (scanning) return;
    setScanning(true);
    setScanStep(0);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setScanStep(i);
      if (i >= SCAN_STEPS.length) {
        clearInterval(id);
        const s = generateSignal(((Date.now() ^ (Math.random() * 1e9)) >>> 0) % 0x7fffffff);
        setSignal(s);
        setPrice(s.price);
        sessionOpen.current = s.price;
        setTicks([s.price]);
        setScanning(false);
        setTab("signal");
      }
    }, 420);
  }, [scanning]);

  // ── copie du signal ──
  const [toast, setToast] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = (msg: string) => {
    setToast(true);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(false), 2200);
    void msg;
  };
  const copySignal = useCallback(async () => {
    const text = signalToText(signal);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast("Signal copié au format institutionnel");
  }, [signal]);

  const change = price - sessionOpen.current;
  const changePct = (change / sessionOpen.current) * 100;

  return (
    <div className="min-h-dvh">
      <div className="ambient" />

      <div className="relative z-10 mx-auto min-h-dvh w-full max-w-[420px] border-[#232c3b] bg-[#0b0e13]/60 md:border-x">
        {/* ── Header ── */}
        <header className="sticky top-0 z-30 border-b border-[#232c3b] bg-[#0b0e13]/95">
          <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e6b450]/50 bg-gradient-to-br from-[#e6b450]/25 to-[#e6b450]/5 text-[#f6d489] shadow-[0_0_18px_rgba(230,180,80,0.25)]">
                <IconIngot size={20} strokeWidth={1.8} />
              </span>
              <div>
                <div className="font-disp text-[15px] font-bold leading-none tracking-wide text-[#e9edf3]">
                  AURUM<span className="text-[#e6b450]">·IQ</span>
                </div>
                <div className="mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#8b95a7]">
                  Terminal XAUUSD
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="flex items-center gap-1.5 rounded-md border border-[#2fd08c]/35 bg-[#2fd08c]/10 px-2 py-1 text-[10px] font-bold text-[#5fe3ac]">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#2fd08c]" /> LIVE
              </span>
              <span className={`rounded-md border px-2 py-1 text-[10px] font-bold ${activeSession ? "border-[#e6b450]/40 bg-[#e6b450]/10 text-[#f6d489]" : "border-white/10 bg-white/[0.04] text-[#8b95a7]"}`}>
                {activeSession ? activeSession.name.split(" ")[0] : "Hors session"}
              </span>
            </div>
          </div>

          {/* Ticker de prix */}
          <div className="flex items-end justify-between px-4 pb-3">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span key={`${price}-${dir}`} className={`font-mono text-[27px] font-bold leading-none ${dir === "up" ? "tick-up" : "tick-down"}`}>
                  {fmt(price)}
                </span>
                <span className={`font-mono flex items-center gap-1 text-[12px] font-bold ${change >= 0 ? "text-[#5fe3ac]" : "text-[#ff8a8a]"}`}>
                  {change >= 0 ? "▲" : "▼"} {change >= 0 ? "+" : ""}{fmt(change)} ({changePct >= 0 ? "+" : ""}{changePct.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %)
                </span>
              </div>
              <div className="font-mono mt-1 text-[10px] text-[#5c6578]">
                H&nbsp;{fmt(sessionOpen.current + 14.2)} · B&nbsp;{fmt(sessionOpen.current - 12.8)} · spread 0,3
              </div>
            </div>
            <div className="hidden shrink-0 min-[370px]:block">
              <PriceSpark data={ticks} up={change >= 0} />
            </div>
          </div>
        </header>

        {/* ── Contenu ── */}
        <main className="relative px-4 pt-4 pb-32">
          {tab === "signal" && (
            <SignalTab signal={signal} scanning={scanning} onRefresh={refresh} onCopy={copySignal} />
          )}
          {tab === "analyse" && <AnalysisTab signal={signal} />}
          {tab === "sessions" && <SessionsTab now={now} events={events} />}
          {tab === "outils" && <ToolsTab signal={signal} historySeed={signal.id >>> 0} />}

          {/* Overlay de scan */}
          {scanning && (
            <div className="absolute inset-x-4 top-4 bottom-4 z-40 flex items-start justify-center">
              <div className="relative w-full overflow-hidden rounded-xl border border-[#e6b450]/35 bg-[#0f141d]/97 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                <div className="scanline pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#e6b450]/12 to-transparent" />
                <div className="font-disp mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f6d489]">
                  Analyse institutionnelle en cours
                </div>
                <ul className="space-y-2.5">
                  {SCAN_STEPS.map((st, i) => (
                    <li key={st} className="flex items-center gap-2.5">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[9px] font-bold transition-all duration-300 ${
                          i < scanStep
                            ? "border-[#2fd08c]/50 bg-[#2fd08c]/15 text-[#5fe3ac]"
                            : i === scanStep
                              ? "pulse-dot border-[#e6b450]/60 bg-[#e6b450]/15 text-[#f6d489]"
                              : "border-[#2d3850] text-[#5c6578]"
                        }`}
                      >
                        {i < scanStep ? "✓" : i + 1}
                      </span>
                      <span
                        className={`text-[12.5px] font-medium transition-colors duration-300 ${
                          i < scanStep ? "text-[#5fe3ac]" : i === scanStep ? "text-[#f6d489]" : "text-[#5c6578]"
                        }`}
                      >
                        {st}
                        {i === scanStep && <span className="blink ml-1 text-[#f6d489]">▍</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#232c3b]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#e6b450] to-[#f6d489] transition-all duration-300"
                    style={{ width: `${(scanStep / SCAN_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </main>

        {/* ── Barre d'onglets ── */}
        <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[420px] -translate-x-1/2 border-t border-[#232c3b] bg-[#0f141d]/97 pb-[env(safe-area-inset-bottom)]">
          <div className="grid grid-cols-4">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex flex-col items-center gap-1 py-2.5 transition-colors duration-200 ${active ? "text-[#f6d489]" : "text-[#5c6578] hover:text-[#8b95a7]"}`}
                >
                  <span
                    className={`absolute top-0 h-[2.5px] w-8 rounded-b-full bg-[#e6b450] transition-all duration-300 ${active ? "opacity-100 shadow-[0_0_10px_rgba(230,180,80,0.8)]" : "opacity-0"}`}
                  />
                  {t.icon({ size: 19, className: active ? "drop-shadow-[0_0_6px_rgba(230,180,80,0.6)]" : "" })}
                  <span className="text-[9.5px] font-bold uppercase tracking-[0.1em]">{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <Toast msg="Signal copié au format institutionnel" show={toast} />
      </div>
    </div>
  );
}
