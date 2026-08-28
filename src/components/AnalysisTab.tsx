import React from "react";
import { Signal } from "../lib/engine";
import { Chip, IconDown, IconLayers, IconRadar, IconTarget, IconUp, SectionTitle } from "./ui";

const TrendArrow: React.FC<{ trend: "Haussière" | "Baissière" | "Neutre" }> = ({ trend }) => {
  if (trend === "Haussière")
    return (
      <span className="flex items-center gap-1 text-[11.5px] font-bold text-[#5fe3ac]">
        <IconUp size={13} strokeWidth={2.6} /> Haussière
      </span>
    );
  if (trend === "Baissière")
    return (
      <span className="flex items-center gap-1 text-[11.5px] font-bold text-[#ff8a8a]">
        <IconDown size={13} strokeWidth={2.6} /> Baissière
      </span>
    );
  return <span className="text-[11.5px] font-bold text-[#8b95a7]">— Neutre</span>;
};

const AnalysisTab: React.FC<{ signal: Signal }> = ({ signal: s }) => {
  const aligned = s.timeframes.filter((t) => (t.trend === "Haussière") === (s.bias === "LONG") && t.trend !== "Neutre").length;

  const kindStyle = {
    bull: { border: "border-l-[#2fd08c]", chip: <Chip tone="long">Demande</Chip> },
    bear: { border: "border-l-[#ff5c5c]", chip: <Chip tone="short">Offre</Chip> },
    liq: { border: "border-l-[#e6b450]", chip: <Chip tone="gold">Liquidité</Chip> },
  } as const;

  return (
    <div className="space-y-5">
      {/* Multi-timeframe */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4">
        <SectionTitle
          icon={<IconLayers size={15} />}
          right={<Chip tone={aligned >= 5 ? "long" : "warn"}>{aligned}/7 alignés</Chip>}
        >
          Tendance multi-timeframe
        </SectionTitle>
        <div className="overflow-hidden rounded-lg border border-[#232c3b]">
          {s.timeframes.map((t, i) => (
            <div
              key={t.tf}
              className={`flex items-center gap-3 px-3 py-2.5 ${i % 2 === 0 ? "bg-[#161d28]" : "bg-[#121720]"} ${i !== 0 ? "border-t border-[#232c3b]" : ""}`}
            >
              <span className="font-mono w-9 text-[12px] font-bold text-[#f6d489]">{t.tf}</span>
              <div className="w-[92px] shrink-0"><TrendArrow trend={t.trend} /></div>
              <span className="font-mono truncate text-[11px] text-[#8b95a7]">{t.structure}</span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[11.5px] leading-snug text-[#8b95a7]">
          Lecture top-down : la décision s'exécute en <span className="font-mono text-[#c4ccda]">M15/M5</span> uniquement quand{" "}
          <span className="font-mono text-[#c4ccda]">H4 → D1</span> racontent la même histoire.
        </p>
      </section>

      {/* Zones institutionnelles */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.08s" }}>
        <SectionTitle icon={<IconTarget size={15} />}>Zones institutionnelles actives</SectionTitle>
        <div className="space-y-2">
          {s.zones.map((z, i) => (
            <div key={i} className={`rounded-lg border border-[#232c3b] ${kindStyle[z.kind].border} border-l-[3px] bg-[#161d28] p-3`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold text-[#e9edf3]">{z.type}</span>
                {kindStyle[z.kind].chip}
              </div>
              <div className="font-mono mt-1 text-[12px] font-semibold text-[#f6d489]">{z.range}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-[#8b95a7]">{z.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Wyckoff */}
      <section className="rise rounded-xl border border-[#e6b450]/25 bg-gradient-to-br from-[#e6b450]/[0.07] to-transparent p-4" style={{ animationDelay: "0.14s" }}>
        <SectionTitle icon={<IconRadar size={15} />}>Lecture Wyckoff D1</SectionTitle>
        <div className="font-mono text-[13px] font-semibold text-[#f6d489]">{s.wyckoff}</div>
        <p className="mt-1.5 text-[12px] leading-snug text-[#c4ccda]">
          La phase identifiée confirme le côté du marché qui absorbe l'offre/la demande. Ne trader que dans le sens de la phase après le{" "}
          <span className="font-mono text-[#f6d489]">test de la zone</span>.
        </p>
      </section>

      {/* Figures chartistes */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.2s" }}>
        <SectionTitle icon={<IconRadar size={15} />}>Figures chartistes détectées</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {s.patterns.map((p) => (
            <Chip key={p} tone="panel"><span className="text-[#c4ccda]">{p}</span></Chip>
          ))}
        </div>
        <div className="mt-4 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">Bougies institutionnelles</div>
        <div className="flex flex-wrap gap-2">
          {s.candles.map((c) => (
            <Chip key={c} tone={s.bias === "LONG" ? "long" : "short"}>{c}</Chip>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AnalysisTab;
