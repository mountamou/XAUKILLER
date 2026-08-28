import React, { useMemo, useState } from "react";
import { computeStats, fmt, generateHistory, PastSignal, Signal } from "../lib/engine";
import { Chip, IconCalc, IconFlag, IconShield, SectionTitle, Sparkline } from "./ui";

const OUTCOME_META: Record<PastSignal["outcome"], { label: string; cls: string }> = {
  TP3: { label: "TP3", cls: "text-[#f6d489] border-[#e6b450]/45 bg-[#e6b450]/10" },
  TP2: { label: "TP2", cls: "text-[#5fe3ac] border-[#2fd08c]/40 bg-[#2fd08c]/10" },
  TP1: { label: "TP1", cls: "text-[#5fe3ac] border-[#2fd08c]/30 bg-[#2fd08c]/[0.06]" },
  BE: { label: "BE", cls: "text-[#8b95a7] border-white/15 bg-white/[0.04]" },
  SL: { label: "SL", cls: "text-[#ff8a8a] border-[#ff5c5c]/40 bg-[#ff5c5c]/10" },
};

const NumField: React.FC<{ label: string; value: string; onChange: (v: string) => void; suffix?: string }> = ({
  label,
  value,
  onChange,
  suffix,
}) => (
  <label className="block">
    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">{label}</span>
    <div className="mt-1 flex items-center rounded-lg border border-[#2d3850] bg-[#161d28] px-3 focus-within:border-[#e6b450]/60">
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="font-mono w-full bg-transparent py-2.5 text-[15px] font-semibold text-[#f6d489] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      {suffix && <span className="font-mono text-[11px] text-[#8b95a7]">{suffix}</span>}
    </div>
  </label>
);

interface Props {
  signal: Signal;
  historySeed: number;
}

const ToolsTab: React.FC<Props> = ({ signal, historySeed }) => {
  const [capital, setCapital] = useState("10000");
  const [riskPct, setRiskPct] = useState(1);
  const [entry, setEntry] = useState(fmt(signal.entry).replace(/\s/g, ""));
  const [sl, setSl] = useState(fmt(signal.stopLoss).replace(/\s/g, ""));

  const history = useMemo(() => generateHistory(historySeed), [historySeed]);
  const stats = useMemo(() => computeStats(history), [history]);

  const calc = useMemo(() => {
    const cap = parseFloat(capital) || 0;
    const e = parseFloat(entry.replace(",", ".")) || 0;
    const s = parseFloat(sl.replace(",", ".")) || 0;
    const dist = Math.abs(e - s);
    const riskUsd = (cap * riskPct) / 100;
    // 1 lot XAUUSD = 100 oz → 1 $ de mouvement = 100 $
    const lots = dist > 0 ? riskUsd / (dist * 100) : 0;
    return { cap, dist, riskUsd, lots: Math.max(0, lots) };
  }, [capital, riskPct, entry, sl]);

  const lotsLabel =
    calc.lots >= 0.01
      ? `${calc.lots.toFixed(2)} lot${calc.lots >= 1.99 ? "s" : ""}`
      : "risque trop large";

  return (
    <div className="space-y-5">
      {/* Calculateur de risque */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4">
        <SectionTitle
          icon={<IconCalc size={15} />}
          right={
            <button
              onClick={() => {
                setEntry(fmt(signal.entry).replace(/\s/g, ""));
                setSl(fmt(signal.stopLoss).replace(/\s/g, ""));
              }}
              className="rounded-md border border-[#e6b450]/40 bg-[#e6b450]/10 px-2 py-1 text-[10.5px] font-bold text-[#f6d489] transition-colors hover:bg-[#e6b450]/20"
            >
              ⇠ Signal courant
            </button>
          }
        >
          Gestion du risque
        </SectionTitle>

        <div className="space-y-3">
          <NumField label="Capital du compte" value={capital} onChange={setCapital} suffix="USD" />

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">Risque par trade</span>
              <span className="font-mono text-[13px] font-bold text-[#f6d489]">{riskPct.toLocaleString("fr-FR")} %</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={3}
              step={0.25}
              value={riskPct}
              onChange={(e) => setRiskPct(parseFloat(e.target.value))}
              className="mt-2 w-full"
              style={{ "--fill": `${((riskPct - 0.25) / 2.75) * 100}%` } as React.CSSProperties}
            />
            <div className="font-mono mt-1 flex justify-between text-[9.5px] text-[#5c6578]">
              <span>0,25 %</span><span>prudence</span><span>agressif</span><span>3 %</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <NumField label="Entrée" value={entry} onChange={setEntry} />
            <NumField label="Stop Loss" value={sl} onChange={setSl} />
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="rounded-lg border border-[#232c3b] bg-[#161d28] p-3">
              <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8b95a7]">Distance au SL</div>
              <div className="font-mono mt-0.5 text-[15px] font-bold text-[#e9edf3]">{calc.dist > 0 ? `${fmt(calc.dist)} pts` : "—"}</div>
            </div>
            <div className="rounded-lg border border-[#ff5c5c]/30 bg-[#ff5c5c]/[0.06] p-3">
              <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8b95a7]">Montant risqué</div>
              <div className="font-mono mt-0.5 text-[15px] font-bold text-[#ff8a8a]">{fmt(calc.riskUsd)} $</div>
            </div>
            <div className="col-span-2 rounded-lg border border-[#e6b450]/35 bg-[#e6b450]/[0.08] p-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8b95a7]">Taille de position</div>
                  <div className="font-mono mt-0.5 text-2xl font-bold text-[#f6d489]">{lotsLabel}</div>
                </div>
                <div className="text-right text-[10px] leading-relaxed text-[#8b95a7]">
                  1 lot = 100 oz
                  <br />
                  <span className="font-mono text-[#c4ccda]">{fmt(calc.dist * 100)} $ / lot / SL</span>
                </div>
              </div>
            </div>
          </div>

          {calc.lots > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-[#232c3b] bg-[#161d28] px-3 py-2.5">
              <IconShield size={14} className="shrink-0 text-[#5fe3ac]" />
              <p className="text-[11px] leading-snug text-[#8b95a7]">
                Projection : <span className="font-mono text-[#5fe3ac]">+{fmt(calc.riskUsd)} $</span> à 1R ·{" "}
                <span className="font-mono text-[#5fe3ac]">+{fmt(calc.riskUsd * 2)} $</span> à 2R ·{" "}
                <span className="font-mono text-[#f6d489]">+{fmt(calc.riskUsd * 3)} $</span> à 3R
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Statistiques */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.08s" }}>
        <SectionTitle icon={<IconFlag size={15} />}>Performance — 14 derniers signaux</SectionTitle>
        <div className="grid grid-cols-4 gap-2">
          {[
            { l: "Réussite", v: `${stats.winRate} %`, c: "#5fe3ac" },
            { l: "R cumulé", v: `+${stats.totalR.toLocaleString("fr-FR")}R`, c: "#f6d489" },
            { l: "Série max", v: `${stats.bestStreak}`, c: "#e9edf3" },
            { l: "Signaux", v: `${stats.total}`, c: "#e9edf3" },
          ].map((s) => (
            <div key={s.l} className="rounded-lg border border-[#232c3b] bg-[#161d28] p-2.5 text-center">
              <div className="font-mono text-[15px] font-bold leading-none" style={{ color: s.c }}>{s.v}</div>
              <div className="mt-1 text-[8.5px] font-bold uppercase tracking-[0.12em] text-[#8b95a7]">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-lg border border-[#232c3b] bg-[#161d28] p-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8b95a7]">Courbe de capital (R)</span>
            <Chip tone="gold">1R = risque unité</Chip>
          </div>
          <Sparkline data={stats.equity} />
        </div>
      </section>

      {/* Journal */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.14s" }}>
        <SectionTitle icon={<IconFlag size={15} />}>Journal des signaux</SectionTitle>
        <div className="space-y-1.5">
          {history.map((p, i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-lg border border-[#232c3b] bg-[#161d28] px-3 py-2.5">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[9px] font-bold ${p.bias === "LONG" ? "border-[#2fd08c]/35 text-[#5fe3ac]" : "border-[#ff5c5c]/35 text-[#ff8a8a]"}`}>
                {p.bias === "LONG" ? "▲" : "▼"}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[12px] font-bold text-[#e9edf3]">{fmt(p.entry)}</span>
                  <span className="truncate text-[10px] text-[#5c6578]">
                    {p.date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })} ·{" "}
                    {p.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <div className="text-[10px] text-[#8b95a7]">Confiance {p.confidence}</div>
              </div>
              <span className={`rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-bold ${OUTCOME_META[p.outcome].cls}`}>
                {OUTCOME_META[p.outcome].label}
              </span>
              <span className={`font-mono w-12 text-right text-[11.5px] font-bold ${p.r >= 0 ? "text-[#5fe3ac]" : "text-[#ff8a8a]"}`}>
                {p.r >= 0 ? "+" : ""}{p.r.toLocaleString("fr-FR")}R
              </span>
            </div>
          ))}
        </div>
      </section>

      <p className="rise text-center text-[10.5px] text-[#5c6578]" style={{ animationDelay: "0.2s" }}>
        Historique simulé à des fins pédagogiques — journal réel tenu côté serveur.
      </p>
    </div>
  );
};

export default ToolsTab;
