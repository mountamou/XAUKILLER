import React from "react";
import {
  EconEvent,
  fmtCountdown,
  fmtEventDate,
  isActiveBlock,
  KILLZONES,
  minutesToBlock,
  nowUTCHours,
  SESSIONS,
} from "../lib/engine";
import { Chip, IconBolt, IconCal, IconClock, IconWarn, SectionTitle } from "./ui";

const fmtH = (h: number) => {
  const hh = Math.floor(((h % 24) + 24) % 24);
  return `${hh.toString().padStart(2, "0")}:00`;
};

interface Props {
  now: Date;
  events: EconEvent[];
}

const SessionsTab: React.FC<Props> = ({ now, events }) => {
  const h = nowUTCHours(now);

  const nextKz = [...KILLZONES]
    .filter((k) => !isActiveBlock(k, h))
    .map((k) => ({ k, mins: minutesToBlock(k, h) }))
    .sort((a, b) => a.mins - b.mins)[0];

  const paris = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Paris" }));

  return (
    <div className="space-y-5">
      {/* Horloge + prochaine kill zone */}
      <section className="rise relative overflow-hidden rounded-xl border border-[#232c3b] bg-[#121720] p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8b95a7]">Heure des marchés</div>
            <div className="font-mono mt-1 text-3xl font-bold text-[#f6d489]">
              {now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
              <span className="blink text-[#e6b450]">:</span>
              {now.toLocaleTimeString("fr-FR", { second: "2-digit" }).slice(-2)}
              <span className="ml-1.5 text-[12px] font-semibold text-[#8b95a7]">UTC</span>
            </div>
            <div className="font-mono mt-0.5 text-[11.5px] text-[#8b95a7]">
              {paris.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} Paris
            </div>
          </div>
          {nextKz && (
            <div className="rounded-lg border border-[#e6b450]/35 bg-[#e6b450]/[0.08] px-3 py-2.5 text-right">
              <div className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#8b95a7]">Prochaine fenêtre</div>
              <div className="mt-0.5 text-[12.5px] font-bold text-[#f6d489]">{nextKz.k.name}</div>
              <div className="font-mono mt-0.5 text-[12px] text-[#e6b450]">dans {fmtCountdown(nextKz.mins)}</div>
            </div>
          )}
        </div>
      </section>

      {/* Timeline 24 h */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.07s" }}>
        <SectionTitle icon={<IconClock size={15} />}>Chronologie 24 h (UTC)</SectionTitle>
        <div className="relative h-24">
          {/* sessions */}
          <div className="absolute top-0 h-7 w-full overflow-hidden rounded-md bg-[#161d28]">
            {SESSIONS.map((s2) => (
              <div
                key={s2.name}
                className="absolute top-0 h-full opacity-55"
                style={{ left: `${(s2.start / 24) * 100}%`, width: `${((Math.min(s2.end, 24) - s2.start) / 24) * 100}%`, background: s2.color }}
              />
            ))}
            <div
              className="absolute top-0 h-full"
              style={{ left: `${(h / 24) * 100}%`, width: "2px", background: "#f6d489", boxShadow: "0 0 10px #e6b450" }}
            />
          </div>
          {/* kill zones */}
          <div className="absolute top-9 h-7 w-full overflow-hidden rounded-md bg-[#161d28]">
            {KILLZONES.map((k) => {
              const end = Math.min(k.end, 24);
              const active = isActiveBlock(k, h);
              const seg = (
                <div
                  key={k.name}
                  className={`absolute top-0 h-full ${active ? "opacity-90" : "opacity-45"}`}
                  style={{ background: k.color, left: `${(k.start / 24) * 100}%`, width: `${((end - k.start) / 24) * 100}%` }}
                />
              );
              return k.end > 24 ? (
                <React.Fragment key={k.name}>
                  {seg}
                  <div className={`absolute top-0 h-full ${active ? "opacity-90" : "opacity-45"}`} style={{ background: k.color, left: "0%", width: `${((k.end - 24) / 24) * 100}%` }} />
                </React.Fragment>
              ) : (
                seg
              );
            })}
            <div className="absolute top-0 h-full" style={{ left: `${(h / 24) * 100}%`, width: "2px", background: "#f6d489", boxShadow: "0 0 10px #e6b450" }} />
          </div>
          {/* graduations */}
          <div className="font-mono absolute bottom-3 flex w-full justify-between text-[9px] text-[#5c6578]">
            {["00", "04", "08", "12", "16", "20", "24"].map((g) => (
              <span key={g}>{g}h</span>
            ))}
          </div>
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5">
          {[...SESSIONS, ...KILLZONES.filter((k) => k.kind === "kz")].map((s2) => (
            <span key={s2.name} className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#8b95a7]">
              <span className="h-2 w-2 rounded-sm" style={{ background: s2.color }} /> {s2.name}
            </span>
          ))}
        </div>
      </section>

      {/* Statut sessions & kill zones */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.13s" }}>
        <SectionTitle icon={<IconBolt size={15} />}>Statut en direct</SectionTitle>
        <div className="space-y-2">
          {[...SESSIONS, ...KILLZONES].map((b) => {
            const active = isActiveBlock(b, h);
            const mins = active ? 0 : minutesToBlock(b, h);
            return (
              <div key={b.name} className={`flex items-center justify-between rounded-lg border px-3 py-2.5 ${active ? "border-[#e6b450]/40 bg-[#e6b450]/[0.07]" : "border-[#232c3b] bg-[#161d28]"}`}>
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${active ? "pulse-dot" : ""}`} style={{ background: active ? b.color : "#3a4557" }} />
                  <div>
                    <div className={`text-[12.5px] font-bold ${active ? "text-[#f6d489]" : "text-[#c4ccda]"}`}>{b.name}</div>
                    <div className="font-mono text-[10.5px] text-[#8b95a7]">
                      {fmtH(b.start)} – {fmtH(b.end)} UTC
                    </div>
                  </div>
                </div>
                {active ? (
                  <Chip tone="gold">ACTIVE</Chip>
                ) : (
                  <span className="font-mono text-[11px] text-[#8b95a7]">dans {fmtCountdown(mins)}</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 rounded-lg border border-[#232c3b] bg-[#161d28] p-3 text-[11.5px] leading-snug text-[#8b95a7]">
          <span className="font-bold text-[#f6d489]">Règle ICT :</span> l'or se manipule en Asie, se retourne à Londres, et accélère à New York.
          Exécuter de préférence pendant une kill zone — jamais entre 16 h et 19 h UTC (creux de liquidité).
        </p>
      </section>

      {/* Calendrier économique */}
      <section className="rise rounded-xl border border-[#232c3b] bg-[#121720] p-4" style={{ animationDelay: "0.19s" }}>
        <SectionTitle icon={<IconCal size={15} />} right={<Chip tone="mute">estimatif</Chip>}>
          Calendrier économique USD
        </SectionTitle>
        <div className="space-y-2">
          {events.map((e, i) => (
            <div key={i} className={`rounded-lg border p-3 ${e.impact === "Élevé" ? "border-[#ff5c5c]/30 bg-[#ff5c5c]/[0.05]" : "border-[#232c3b] bg-[#161d28]"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-bold text-[#e9edf3]">{e.name}</span>
                <Chip tone={e.impact === "Élevé" ? "short" : "warn"}>{e.impact}</Chip>
              </div>
              <div className="font-mono mt-1 text-[11px] font-semibold text-[#f6d489]">
                {fmtEventDate(e.date)} · {e.date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} UTC
              </div>
              <div className="mt-1 text-[11px] leading-snug text-[#8b95a7]">{e.note}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#f2a93b]/30 bg-[#f2a93b]/[0.06] p-3">
          <span className="mt-0.5 text-[#f2a93b]"><IconWarn size={15} /></span>
          <p className="text-[11.5px] leading-snug text-[#e8d9b8]">
            Aucun trade 30 min avant/après un événement <span className="font-bold">Élevé</span>. La chasse aux stops précède quasi systématiquement NFP, CPI et FOMC.
          </p>
        </div>
      </section>
    </div>
  );
};

export default SessionsTab;
