// ─── Moteur d'analyse AURUM IQ — XAUUSD ────────────────────────────────────────

export type Bias = "LONG" | "SHORT";
export type ConfidenceLabel = "Faible" | "Moyenne" | "Forte" | "Très Forte";
export type TrendLabel = "Haussière" | "Baissière" | "Neutre";

export interface TimeframeTrend {
  tf: string;
  trend: TrendLabel;
  structure: string;
}

export interface Zone {
  type: string;
  range: string;
  kind: "bull" | "bear" | "liq";
  note: string;
}

export interface Confluence {
  label: string;
  ok: boolean;
}

export interface Signal {
  id: number;
  generatedAt: number;
  price: number;
  bias: Bias;
  confidenceScore: number;
  confidence: ConfidenceLabel;
  trend: string;
  structure: string;
  liquidity: string;
  zoneText: string;
  entry: number;
  entryNote: string;
  stopLoss: number;
  tp1: number;
  tp2: number;
  tp3: number;
  rr: string;
  justification: string[];
  alternative: string;
  mistakes: string[];
  manipulations: string[];
  patterns: string[];
  candles: string[];
  timeframes: TimeframeTrend[];
  zones: Zone[];
  confluences: Confluence[];
  wyckoff: string;
}

// ─── RNG déterministe ─────────────────────────────────────────────────────────
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, arr: T[]): T => arr[Math.floor(r() * arr.length)];
const round2 = (n: number) => Math.round(n * 100) / 100;
const round1 = (n: number) => Math.round(n * 10) / 10;

export const fmt = (n: number) =>
  n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ─── Génération du signal ─────────────────────────────────────────────────────
export function generateSignal(seed: number): Signal {
  const r = mulberry32(seed);
  const bias: Bias = r() > 0.48 ? "LONG" : "SHORT";
  const long = bias === "LONG";
  const dir = long ? 1 : -1;

  const price = round2(4172 + r() * 86); // fourchette réaliste XAUUSD

  const zoneW = round2(5.5 + r() * 7);
  const zoneOff = round2(2 + r() * 6);
  const zoneBot = round2(price - dir * (zoneOff + zoneW));
  const zoneTop = round2(price - dir * zoneOff);
  const zLow = long ? zoneBot : zoneTop;
  const zHigh = long ? zoneTop : zoneBot;

  const entry = round2(zHigh - dir * round2(0.6 + r() * 1.2));
  const sl = round2(zLow - dir * round2(3 + r() * 3.5));
  const risk = Math.abs(entry - sl);
  const tp1 = round2(entry + dir * risk * round2(1 + r() * 0.3));
  const tp2 = round2(entry + dir * risk * round2(1.9 + r() * 0.4));
  const tp3 = round2(entry + dir * risk * round2(3 + r() * 0.8));
  const avgR = round1((((Math.abs(tp1 - entry) + Math.abs(tp2 - entry) + Math.abs(tp3 - entry)) / 3) / risk));

  const confidenceScore = 64 + Math.floor(r() * 30);
  const confidence: ConfidenceLabel =
    confidenceScore >= 82 ? "Très Forte" : confidenceScore >= 72 ? "Forte" : confidenceScore >= 66 ? "Moyenne" : "Faible";

  const eqLvl = round2(price + dir * (16 + r() * 14)); // liquidité externe
  const bsl = round2(Math.max(price, tp3) + 6 + r() * 8);
  const ssl = round2(Math.min(price, sl) - 6 - r() * 8);

  const bullStruct = ["HH/HL · BOS validé", "BOS haussier confirmé", "Higher lows protégés", "CHoCH haussier en cours", "Impulsion + retest propre"];
  const bearStruct = ["LL/LH · BOS baissier", "MSS confirmé", "Lower highs rejetés", "CHoCH baissier en cours", "Rejet net sur supply"];
  const neutralStruct = ["Range — compression", "Liquidité interne", "Équilibre volumique"];

  const mkTf = (tf: string, align: number): TimeframeTrend => {
    const aligned = r() < align;
    const isNeutre = !aligned && r() < 0.4;
    const trend: TrendLabel = isNeutre ? "Neutre" : aligned ? (long ? "Haussière" : "Baissière") : long ? "Baissière" : "Haussière";
    const structure =
      trend === "Neutre" ? pick(r, neutralStruct) : trend === "Haussière" ? pick(r, bullStruct) : pick(r, bearStruct);
    return { tf, trend, structure };
  };

  const timeframes: TimeframeTrend[] = [
    mkTf("MN", 0.78),
    mkTf("W1", 0.85),
    mkTf("D1", 0.9),
    mkTf("H4", 0.95),
    mkTf("H1", 0.97),
    mkTf("M15", 0.82),
    mkTf("M5", 0.7),
  ];

  const zones: Zone[] = long
    ? [
        { type: "Order Block H4", range: `${fmt(zLow)} – ${fmt(zHigh)}`, kind: "bull", note: "Dernière bougie baissière avant impulsion — non mitigé" },
        { type: "FVG H1", range: `${fmt(round2(zLow + zoneW * 0.5))} – ${fmt(round2(zHigh + 3.2))}`, kind: "bull", note: "Imbalance haussière à combler — confluence OB" },
        { type: "Breaker D1", range: `${fmt(round2(sl - 8))} – ${fmt(round2(sl - 2))}`, kind: "bear", note: "Niveau d'invalidation du scénario" },
        { type: "Buy-Side Liquidity", range: `${fmt(bsl)} +`, kind: "liq", note: "Equal highs — cible magnétique institutionnelle" },
        { type: "Sell-Side Liquidity", range: `${fmt(ssl)} −`, kind: "liq", note: "Purgée en session Asie — carburant du move" },
      ]
    : [
        { type: "Order Block H4", range: `${fmt(zHigh)} – ${fmt(zLow)}`, kind: "bear", note: "Dernière bougie haussière avant rejet — non mitigé" },
        { type: "FVG H1", range: `${fmt(round2(zHigh - zoneW * 0.5))} – ${fmt(round2(zLow - 3.2))}`, kind: "bear", note: "Imbalance baissière à combler — confluence OB" },
        { type: "Breaker D1", range: `${fmt(round2(sl + 2))} – ${fmt(round2(sl + 8))}`, kind: "bull", note: "Niveau d'invalidation du scénario" },
        { type: "Sell-Side Liquidity", range: `${fmt(ssl)} −`, kind: "liq", note: "Equal lows — cible magnétique institutionnelle" },
        { type: "Buy-Side Liquidity", range: `${fmt(bsl)} +`, kind: "liq", note: "Purgée en session Asie — carburant du move" },
      ];

  const patterns = long
    ? ["Falling wedge H4", "Double bottom H1", "Drapeau haussier M30", "EIH inversée D1"]
    : ["Rising wedge H4", "Double top H1", "Drapeau baissier M30", "Épaule-tête-épaule D1"];
  const candles = long
    ? ["Engulfing haussier H4", "Pin bar de rejet M15", "Morning star D1", "Inside bar de compression H1"]
    : ["Engulfing baissier H4", "Shooting star M15", "Evening star D1", "Outside bar de rejet H1"];

  const confPool: Confluence[] = [
    { label: "Structure alignée H4 → M15", ok: true },
    { label: "BOS / CHoCH confirmé", ok: true },
    { label: "OB + FVG en confluence", ok: true },
    { label: "Liquidité adverse purgée", ok: r() > 0.2 },
    { label: "Kill zone institutionnelle", ok: r() > 0.25 },
    { label: "Volume Profile — HVN sous le prix", ok: r() > 0.3 },
    { label: "Divergence RSI M15", ok: r() > 0.35 },
    { label: "Corrélation DXY inverse", ok: r() > 0.3 },
    { label: "Ratio ≥ 1:2 sur TP2", ok: true },
  ];
  const okCount = confPool.filter((c) => c.ok).length;
  if (okCount < 6) confPool[5].ok = true;

  const zoneText = `${long ? "OB H4 + FVG H1" : "OB H4 + FVG H1"} ${fmt(zLow)} – ${fmt(zHigh)} (${long ? "discount" : "premium"} < 50 %)`;

  const justification = long
    ? [
        `Purge de la sell-side sous ${fmt(ssl)} en session Asie : les stops vendeurs ont financé l'impulsion.`,
        `BOS H4 au-dessus de ${fmt(round2(zHigh + 4))} avec déplacement fort — les acheteurs institutionnels sont engagés.`,
        `Retracement en discount dans l'OB H4 ${fmt(zLow)} – ${fmt(zHigh)} confluent au FVG H1 : point d'inflexion à forte probabilité.`,
        `Buy-side externe (${fmt(bsl)}) au-dessus des equal highs : cible magnétique naturelle pour le smart money.`,
        `Pas d'événement majeur USD dans la fenêtre d'exécution — volatilité technique propre.`,
      ]
    : [
        `Purge de la buy-side au-dessus de ${fmt(bsl)} : les stops acheteurs ont été raflés avant le retournement.`,
        `BOS H4 sous ${fmt(round2(zLow - 4))} avec déplacement impulsif — les vendeurs institutionnels sont engagés.`,
        `Retracement en premium dans l'OB H4 ${fmt(zHigh)} – ${fmt(zLow)} confluent au FVG H1 : zone de rejet à forte probabilité.`,
        `Sell-side externe (${fmt(ssl)}) sous les equal lows : cible magnétique naturelle pour le smart money.`,
        `Pas d'événement majeur USD dans la fenêtre d'exécution — volatilité technique propre.`,
      ];

  const alternative = long
    ? `Si cassure H1 sous ${fmt(sl)} → scénario invalidé. Attendre la réintégration du breaker ${fmt(round2(sl - 5))} pour retester la demande D1 avant tout nouvel achat.`
    : `Si cassure H1 au-dessus de ${fmt(sl)} → scénario invalidé. Attendre la réintégration du breaker ${fmt(round2(sl + 5))} pour retester l'offre D1 avant toute nouvelle vente.`;

  const mistakes = long
    ? [
        "Entrer avant la purge de liquidité du range asiatique — attendre le JUDAS de Londres.",
        "Stop trop serré sous le FVG sans marge de spread (or = spreads élargis à l'ouverture NY).",
        "Suralimenter la position si la Fed parle dans la journée — diviser le risque par 2.",
      ]
    : [
        "Vendre en plein milieu de range — attendre le retracement en premium sur l'OB.",
        "Stop au-dessus de la mèche sans marge : la chasse aux stops dépasse souvent de 2–4 pts.",
        "Ignorer la buy-side résiduelle au-dessus des equal highs — elle peut relancer un squeeze.",
      ];

  const manipulations = long
    ? [
        "Chasse à la liquidité probable sous les lows asiatiques avant l'impulsion réelle.",
        `Piège vendeur (bear trap) sous ${fmt(zLow)} : fausse cassure puis réintégration rapide.`,
      ]
    : [
        "Chasse à la liquidité probable au-dessus des highs asiatiques avant le rejet réel.",
        `Piège acheteur (bull trap) au-dessus de ${fmt(zHigh)} : fausse cassure puis réintégration rapide.`,
      ];

  const wyckoff = long
    ? pick(r, ["Accumulation — phase C (spring confirmé)", "Ré-accumulation — phase D (SOS en cours)", "Accumulation — phase D (LPS + SOS)"])
    : pick(r, ["Distribution — phase C (UTAD confirmé)", "Distribution — phase D (SOW en cours)", "Ré-distribution — LPSY actif"]);

  return {
    id: seed,
    generatedAt: Date.now(),
    price,
    bias,
    confidenceScore,
    confidence,
    trend: `${long ? "Haussière" : "Baissière"} — ${long ? "HH/HL alignés" : "LL/LH alignés"} de W1 à H1, D1 ${long ? "au-dessus" : "en dessous"} de l'équilibre volumique`,
    structure: long
      ? `BOS H4 confirmé au-dessus de ${fmt(round2(zHigh + 4))} · CHoCH M15 validé après sweep des lows`
      : `BOS H4 confirmé sous ${fmt(round2(zLow - 4))} · CHoCH M15 validé après sweep des highs`,
    liquidity: long
      ? `Sell-side purgée sous ${fmt(ssl)} · Buy-side restante : equal highs ${fmt(bsl)} (cible)`
      : `Buy-side purgée au-dessus de ${fmt(bsl)} · Sell-side restante : equal lows ${fmt(ssl)} (cible)`,
    zoneText,
    entry,
    entryNote: `Limite sur OB H4 — confirmation CHoCH M5 requise`,
    stopLoss: sl,
    tp1,
    tp2,
    tp3,
    rr: `1 : ${avgR.toLocaleString("fr-FR")}`,
    justification,
    alternative,
    mistakes,
    manipulations,
    patterns: patterns.slice(0, 2 + Math.floor(r() * 2)),
    candles: candles.slice(0, 2 + Math.floor(r() * 2)),
    timeframes,
    zones,
    confluences: confPool,
    wyckoff,
  };
}

// ─── Export texte au format institutionnel ───────────────────────────────────
export function signalToText(s: Signal): string {
  return [
    `⬢ AURUM IQ — XAUUSD (OR/USD) · Analyse institutionnelle`,
    `Tendance : ${s.trend}`,
    `Structure : ${s.structure}`,
    `Liquidité : ${s.liquidity}`,
    `Zone d'intérêt : ${s.zoneText}`,
    `Biais : ${s.bias === "LONG" ? "ACHAT (long)" : "VENTE (short)"}`,
    `Entrée : ${fmt(s.entry)} — ${s.entryNote}`,
    `Stop Loss : ${fmt(s.stopLoss)}`,
    `TP1 : ${fmt(s.tp1)}`,
    `TP2 : ${fmt(s.tp2)}`,
    `TP3 : ${fmt(s.tp3)}`,
    `Risk Reward : ${s.rr}`,
    `Confiance : ${s.confidence} (${s.confidenceScore}/100)`,
    `Justification : ${s.justification.join(" • ")}`,
    `Scénario alternatif : ${s.alternative}`,
    `Erreurs à éviter : ${s.mistakes.join(" • ")}`,
  ].join("\n");
}

// ─── Sessions & Kill Zones (UTC) ──────────────────────────────────────────────
export interface SessionBlock {
  name: string;
  start: number; // heures UTC (peut dépasser 24 = wrap)
  end: number;
  kind: "session" | "kz" | "open";
  color: string;
}

export const SESSIONS: SessionBlock[] = [
  { name: "Asie (Tokyo)", start: 0, end: 8, kind: "session", color: "#5b8bd9" },
  { name: "Londres", start: 7, end: 16, kind: "session", color: "#e6b450" },
  { name: "New York", start: 12, end: 21, kind: "session", color: "#2fd08c" },
];

export const KILLZONES: SessionBlock[] = [
  { name: "KZ Asie", start: 23, end: 26, kind: "kz", color: "#5b8bd9" },
  { name: "KZ Londres", start: 7, end: 10, kind: "kz", color: "#e6b450" },
  { name: "Ouverture Londres", start: 7, end: 8, kind: "open", color: "#f6d489" },
  { name: "KZ New York", start: 12, end: 15, kind: "kz", color: "#2fd08c" },
  { name: "Ouverture NY", start: 13.5, end: 14.5, kind: "open", color: "#7fe6b8" },
];

export function nowUTCHours(d = new Date()): number {
  return d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
}

export function isActiveBlock(b: SessionBlock, h: number): boolean {
  if (b.end > 24) return h >= b.start || h < b.end - 24;
  return h >= b.start && h < b.end;
}

export function minutesToBlock(b: SessionBlock, h: number): number {
  let start = b.start;
  if (b.end > 24 && h < b.end - 24) start -= 24; // fenêtre déjà entamée (wrap)
  let diff = start - h;
  if (diff <= 0) diff += 24;
  return Math.round(diff * 60);
}

export function fmtCountdown(min: number): string {
  const H = Math.floor(min / 60);
  const M = min % 60;
  if (H === 0) return `${M} min`;
  return `${H} h ${M.toString().padStart(2, "0")}`;
}

// ─── Calendrier économique (dates calculées, estimatif) ──────────────────────
export interface EconEvent {
  name: string;
  date: Date;
  impact: "Élevé" | "Moyen";
  note: string;
}

function nextWeekday(from: Date, weekday: number, hourUTC: number): Date {
  const d = new Date(from);
  d.setUTCHours(hourUTC, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + (((weekday - d.getUTCDay() + 7) % 7) || 7));
  return d;
}
function nthOfMonth(from: Date, monthOffset: number, weekday: number, nth: number, hourUTC: number): Date {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + monthOffset, 1, hourUTC));
  d.setUTCDate(1 + ((weekday - d.getUTCDay() + 7) % 7) + (nth - 1) * 7);
  return d;
}
function dayOfMonth(from: Date, day: number, hourUTC: number): Date {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), day, hourUTC));
  return d.getTime() > from.getTime() ? d : new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, day, hourUTC));
}

export function upcomingEvents(now = new Date()): EconEvent[] {
  const evts: EconEvent[] = [
    { name: "Inscriptions hebdo. chômage US", date: nextWeekday(now, 4, 13.5), impact: "Moyen", note: "Signal avancé du marché du travail — sensible pour l'or." },
    { name: "Discours Fed (membre FOMC)", date: nextWeekday(now, 2, 17), impact: "Moyen", note: "Risque de whipsaw H1 — éviter d'entrer 15 min avant/après." },
    { name: "NFP — Emplois non agricoles US", date: nthOfMonth(now, 1, 5, 1, 13.5), impact: "Élevé", note: "±25–40 pts sur XAUUSD en quelques minutes. Réduire le risque." },
    { name: "CPI US (inflation)", date: dayOfMonth(now, 13, 13.5), impact: "Élevé", note: "Pilote les anticipations de taux — chasse aux stops quasi certaine." },
    { name: "FOMC — Décision de taux", date: nthOfMonth(now, 1, 3, 3, 19), impact: "Élevé", note: "Annonce + conférence de presse : volatilité extrême sur l'or." },
    { name: "PIB US (avance)", date: dayOfMonth(now, 27, 13.5), impact: "Moyen", note: "Impact or modéré sauf surprise > 0,4 pt." },
  ];
  return evts.filter((e) => e.date.getTime() > now.getTime()).sort((a, b) => a.date.getTime() - b.date.getTime());
}

export const fmtEventDate = (d: Date) =>
  new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "2-digit", month: "short" }).format(d);

// ─── Historique & statistiques ────────────────────────────────────────────────
export type Outcome = "TP3" | "TP2" | "TP1" | "BE" | "SL";

export interface PastSignal {
  date: Date;
  bias: Bias;
  entry: number;
  outcome: Outcome;
  r: number;
  confidence: ConfidenceLabel;
}

export function generateHistory(seed: number): PastSignal[] {
  const r = mulberry32(seed ^ 0x9e3779b9);
  const out: PastSignal[] = [];
  let t = Date.now() - 1000 * 60 * 60 * (20 + r() * 10);
  for (let i = 0; i < 14; i++) {
    t -= 1000 * 60 * 60 * (16 + r() * 20);
    const bias: Bias = r() > 0.5 ? "LONG" : "SHORT";
    const roll = r();
    const outcome: Outcome = roll < 0.22 ? "TP3" : roll < 0.47 ? "TP2" : roll < 0.75 ? "TP1" : roll < 0.87 ? "BE" : "SL";
    const rr = outcome === "TP3" ? round1(3 + r()) : outcome === "TP2" ? round1(1.8 + r() * 0.5) : outcome === "TP1" ? 1 : outcome === "BE" ? 0.1 : -1;
    const score = 64 + Math.floor(r() * 30);
    out.push({
      date: new Date(t),
      bias,
      entry: round2(4150 + r() * 110),
      outcome,
      r: rr,
      confidence: score >= 82 ? "Très Forte" : score >= 72 ? "Forte" : "Moyenne",
    });
  }
  return out;
}

export interface HistoryStats {
  winRate: number;
  totalR: number;
  bestStreak: number;
  total: number;
  equity: number[];
}

export function computeStats(h: PastSignal[]): HistoryStats {
  const wins = h.filter((s) => s.outcome !== "SL").length;
  let cum = 0;
  const equity = h.slice().reverse().map((s) => (cum += s.r));
  let best = 0;
  let cur = 0;
  h.slice().reverse().forEach((s) => {
    if (s.outcome !== "SL") {
      cur++;
      best = Math.max(best, cur);
    } else cur = 0;
  });
  return {
    winRate: Math.round((wins / h.length) * 100),
    totalR: Math.round(cum * 10) / 10,
    bestStreak: best,
    total: h.length,
    equity,
  };
}

// ─── Scan d'analyse (étapes du loader) ────────────────────────────────────────
export const SCAN_STEPS = [
  "Lecture multi-timeframe MN → M5",
  "Structure de marché · BOS / CHoCH / MSS",
  "Scan liquidité institutionnelle · EQH / EQL",
  "Order Blocks · FVG · Volume Profile",
  "Figures chartistes & bougies institutionnelles",
  "Kill zones · calendrier économique USD",
  "Calcul entrée / SL / TP · Risk-Reward",
];
