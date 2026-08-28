import React, { useMemo } from "react";
import { fmt, Signal } from "../lib/engine";
import { Chip, Gauge, IconBolt, IconCheck, IconCopy, IconDown, IconRefresh, IconShield, IconTarget, IconUp, IconWarn, IconX, SectionTitle } from "./ui";

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="border-b border-[#232c3b] py-2.5 last:border-0">
    <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">{label}</div>
    <div className="mt-0.5 text-[13px] font-medium leading-snug text-[#e9edf3]">{value}</div>
  </div>
);

// Échelle visuelle SL → Entrée → TP3
const LevelLadder: React.FC<{ s: Signal }> = ({ s }) => {
  const levels = [s.stopLoss, s.entry, s.tp1, s.tp2, s.tp3];
  const min = Math.min(...levels);
  const max = Math.max(...levels);
  const pos = (v: number) => ((v - min) / (max - min || 1)) * 100;
  const long = s.bias === "LONG";
  const e = pos(s.entry);
  const sl = pos(s.stopLoss);
  const riskL = Math.min(e, sl);
  const riskW = Math.abs(e - sl);

  const mark = (v: number, label: string, color: string, mono: string, above: boolean) => {
    const p = pos(v);
    const align = p <= 8 ? "left-0 text-left" : p >= 92 ? "right-0 text-right" : "left-1/2 -translate-x-1/2 text-center";
    return (
      <div key={label} className="absolute top-0 h-full" style={{ left: `${p}%` }}>
        <div className="absolute top-1/2 h-[26px] w-[2px] -translate-y-1/2 rounded" style={{ background: color, boxShadow: `0 0 8px ${color}88` }} />
        <div className={`absolute whitespace-nowrap ${align} ${above ? "-top-5" : "-bottom-5"}`}>
          <div className="text-[8.5px] font-bold uppercase tracking-wider" style={{ color }}>{label}</div>
          <div className="font-mono text-[10.5px] font-semibold text-[#c4ccda]">{mono}</div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative mt-8 mb-8 h-[6px] rounded-full bg-[#232c3b]">
      <div className="bar-grow absolute top-0 h-full rounded-full bg-gradient-to-r from-[#ff5c5c]/70 to-[#f2a93b]/70" style={{ left: `${riskL}%`, width: `${riskW}%` }} />
      <div className="bar-grow absolute top-0 h-full rounded-full bg-gradient-to-r from-[#2fd08c]/80 to-[#e6b450]" style={{ left: `${long ? e : pos(s.tp3)}%`, width: `${long ? 100 - e : e - pos(s.tp3)}%`, animationDelay: "0.15s" }} />
      {mark(s.stopLoss, "SL", "#ff5c5c", fmt(s.stopLoss), true)}
      {mark(s.entry, "Entrée", "#f6d489", fmt(s.entry), false)}
      {mark(s.tp1, "TP1", "#5fe3ac", fmt(s.tp1), true)}
      {mark(s.tp2, "TP2", "#5fe3ac", fmt(s.tp2), false)}
      {mark(s.tp3, "TP3", "#e6b450", fmt(s.tp3), true)}
    </div>
  );
};

interface Props {
  signal: Signal;
  scanning: boolean;
  onRefresh: () => void;
  onCopy: () => void;
  live?: boolean;
  lastUpdate?: number;
}

const SignalTab: React.FC<Props> = ({ signal: s, scanning, onRefresh, onCopy, live, lastUpdate }) => {
  const long = s.bias === "LONG";
  const okConf = s.confluences.filter((c) => c.ok).length;

  const scanTime = useMemo(
    () => new Date(s.generatedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    [s.generatedAt]
  );

  return (
    <div className="space-y-5">
      {/* Bandeau biais + confiance */}
      <div className={`rise relative overflow-hidden rounded-xl border p-4 ${long ? "border-[#2fd08c]/35 bg-gradient-to-br from-[#2fd08c]/[0.09] to-transparent" : "border-[#ff5c5c]/35 bg-gradient-to-br from-[#ff5c5c]/[0.09] to-transparent"}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-[180px] flex-1">
            <div className="flex items-center gap-2">
              <span className={`flex h-10 w-10 items-center justify-center rounded-lg border ${long ? "border-[#2fd08c]/40 bg-[#2fd08c]/10 text-[#5fe3ac]" : "border-[#ff5c5c]/40 bg-[#ff5c5c]/10 text-[#ff8a8a]"}`}>
                {long ? <IconUp size={20} strokeWidth={2.4} /> : <IconDown size={20} strokeWidth={2.4} />}
              </span>
              <div>
                <div className="font-disp text-xl font-bold leading-none tracking-wide" style={{ color: long ? "#5fe3ac" : "#ff8a8a" }}>
                  {long ? "ACHAT" : "VENTE"}
                </div>
                <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8b95a7]">XAUUSD · Or / Dollar</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <Chip tone={long ? "long" : "short"}>{long ? "Biais haussier" : "Biais baissier"}</Chip>
              {live ? (
                <Chip tone="long">
                  Temps réel · {lastUpdate ? new Date(lastUpdate).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "…"}
                </Chip>
              ) : (
                <Chip tone="mute">Scan {scanTime}</Chip>
              )}
              <Chip tone="gold">{okConf}/{s.confluences.length} confluences</Chip>
            </div>
          </div>
          <div className="shrink-0">
            <Gauge score={s.confidenceScore} label={`Confiance ${s.confidence}`} />
          </div>
        </div>
      </div>

      {/* Plan de trade */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.06s" }}>
        <SectionTitle icon={<IconTarget size={15} />} right={<Chip tone="gold">R/R {s.rr}</Chip>}>
          Plan de trade
        </SectionTitle>

        <LevelLadder s={s} />

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-[#e6b450]/30 bg-[#e6b450]/[0.07] p-3">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">Entrée optimale</div>
            <div className="font-mono text-lg font-bold text-[#f6d489]">{fmt(s.entry)}</div>
            <div className="mt-0.5 text-[10.5px] leading-snug text-[#8b95a7]">{s.entryNote}</div>
          </div>
          <div className="rounded-lg border border-[#ff5c5c]/30 bg-[#ff5c5c]/[0.06] p-3">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">Stop Loss</div>
            <div className="font-mono text-lg font-bold text-[#ff8a8a]">{fmt(s.stopLoss)}</div>
            <div className="mt-0.5 text-[10.5px] leading-snug text-[#8b95a7]">Sous la zone + marge spread</div>
          </div>
          {[
            { l: "TP1 · 50 %", v: s.tp1, r: `≈ ${fmt(Math.abs(s.tp1 - s.entry))} pts` },
            { l: "TP2 · 30 %", v: s.tp2, r: `≈ ${fmt(Math.abs(s.tp2 - s.entry))} pts` },
          ].map((tp) => (
            <div key={tp.l} className="rounded-lg border border-[#232c3b] bg-[#161d28] p-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">{tp.l}</div>
              <div className="font-mono text-lg font-bold text-[#5fe3ac]">{fmt(tp.v)}</div>
              <div className="mt-0.5 font-mono text-[10.5px] text-[#8b95a7]">{tp.r}</div>
            </div>
          ))}
          <div className="col-span-2 rounded-lg border border-[#e6b450]/25 bg-[#161d28] p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">TP3 · runner 20 %</div>
                <div className="font-mono text-lg font-bold text-[#e6b450]">{fmt(s.tp3)}</div>
              </div>
              <div className="text-right text-[10.5px] leading-snug text-[#8b95a7]">
                Cible : liquidité externe
                <br />
                <span className="font-mono text-[#c4ccda]">{long ? "equal highs" : "equal lows"}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Fiche d'analyse */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.12s" }}>
        <SectionTitle icon={<IconBolt size={15} />}>Fiche d'analyse institutionnelle</SectionTitle>
        <Row label="Tendance" value={s.trend} />
        <Row label="Structure" value={<span className="font-mono text-[12.5px]">{s.structure}</span>} />
        <Row label="Liquidité" value={<span className="font-mono text-[12.5px]">{s.liquidity}</span>} />
        <Row label="Zone d'intérêt" value={<span className="font-mono text-[12.5px] text-[#f6d489]">{s.zoneText}</span>} />
      </section>

      {/* Justification */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.16s" }}>
        <SectionTitle icon={<IconCheck size={15} />}>Pourquoi ce trade est valide</SectionTitle>
        <ul className="space-y-2.5">
          {s.justification.map((j, i) => (
            <li key={i} className="flex gap-2.5 text-[13px] leading-snug text-[#c4ccda]">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#2fd08c]/15 text-[#5fe3ac]">
                <IconCheck size={10} strokeWidth={3} />
              </span>
              <span>{j}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Confluences */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.2s" }}>
        <SectionTitle icon={<IconShield size={15} />} right={<Chip tone={okConf >= 7 ? "long" : "warn"}>{okConf}/9 validées</Chip>}>
          Confluences
        </SectionTitle>
        <div className="grid grid-cols-1 gap-1.5">
          {s.confluences.map((c, i) => (
            <div key={i} className={`flex items-center justify-between rounded-lg border px-3 py-2 text-[12.5px] font-medium ${c.ok ? "border-[#232c3b] bg-[#161d28] text-[#c4ccda]" : "border-[#232c3b]/60 bg-transparent"}`}>
              <span className={c.ok ? "" : "text-[#697488] line-through decoration-[#697488]/60"}>{c.label}</span>
              {c.ok ? (
                <span className="text-[#5fe3ac]"><IconCheck size={14} strokeWidth={2.6} /></span>
              ) : (
                <span className="text-[#5c6578]"><IconX size={13} /></span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Manipulations */}
      <section className="rise rounded-xl border border-[#f2a93b]/30 bg-[#f2a93b]/[0.06] p-4" style={{ animationDelay: "0.24s" }}>
        <SectionTitle icon={<IconWarn size={15} />}>
          <span className="text-[#f2a93b]">Manipulations détectées</span>
        </SectionTitle>
        <ul className="space-y-2">
          {s.manipulations.map((m, i) => (
            <li key={i} className="flex gap-2.5 text-[12.5px] leading-snug text-[#e8d9b8]">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f2a93b]" />
              {m}
            </li>
          ))}
        </ul>
      </section>

      {/* Scénario alternatif + erreurs */}
      <section className="rise space-y-3" style={{ animationDelay: "0.28s" }}>
        <div className="rounded-xl border border-[#232c3b] bg-[#121720] p-4">
          <div className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">
            <IconRefresh size={12} /> Scénario alternatif
          </div>
          <p className="text-[13px] leading-snug text-[#c4ccda]">{s.alternative}</p>
        </div>
        <div className="rounded-xl border border-[#ff5c5c]/25 bg-[#121720] p-4">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#ff8a8a]">
            <IconX size={12} /> Erreurs à éviter
          </div>
          <ul className="space-y-2">
            {s.mistakes.map((m, i) => (
              <li key={i} className="flex gap-2.5 text-[12.5px] leading-snug text-[#c4ccda]">
                <span className="font-mono text-[11px] font-bold text-[#ff8a8a]">{String(i + 1).padStart(2, "0")}</span>
                {m}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Actions */}
      <div className="rise flex gap-2.5" style={{ animationDelay: "0.32s" }}>
        <button
          onClick={onCopy}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#e6b450]/50 bg-[#e6b450]/10 py-3.5 text-sm font-bold text-[#f6d489] transition-all duration-200 hover:bg-[#e6b450]/20 active:scale-[0.97]"
        >
          <IconCopy size={16} /> Copier le signal
        </button>
        <button
          onClick={onRefresh}
          disabled={scanning}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#e6b450] py-3.5 text-sm font-bold text-[#0b0e13] shadow-[0_6px_24px_rgba(230,180,80,0.3)] transition-all duration-200 hover:bg-[#f6d489] active:scale-[0.97] disabled:opacity-50"
        >
          <IconRefresh size={16} className={scanning ? "animate-spin" : ""} /> {live ? "Actualiser (live)" : "Actualiser"}
        </button>
      </div>

      <p className="rise px-2 text-center text-[10.5px] leading-relaxed text-[#5c6578]" style={{ animationDelay: "0.36s" }}>
        {live ? (
          <>
            Bougies réelles XAU/USD fournies par <span className="text-[#8b95a7]">Twelve Data</span> — analyse SMC générée localement.
          </>
        ) : (
          <>Moteur d'analyse pédagogique sur données simulées.</>
        )}{" "}
        Ne constitue pas un conseil financier.
        <br />
        Trading de l'or à effet de levier : risque de perte en capital.
      </p>
    </div>
  );
};

export default SignalTab;
