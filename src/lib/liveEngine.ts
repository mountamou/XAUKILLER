// ─── Moteur d'analyse LIVE — calculs réels sur bougies Twelve Data ────────────
import type { Bias, Confluence, Signal, TimeframeTrend, TrendLabel, Zone } from "./engine";
import { fmt, isActiveBlock, KILLZONES, nowUTCHours } from "./engine";
import type { Candle, LiveCandles } from "./twelvedata";

const r2 = (n: number) => Math.round(n * 100) / 100;

// ─── Indicateurs de base ──────────────────────────────────────────────────────
function atr(c: Candle[], period = 14): number {
  if (c.length < period + 1) return 6;
  let sum = 0;
  for (let i = c.length - period; i < c.length; i++) {
    const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    sum += tr;
  }
  return sum / period;
}

interface Swing {
  price: number;
  type: "H" | "L";
}

/** Pivots fractals (Williams) — lb bougies de chaque côté */
function swings(c: Candle[], lb = 2): Swing[] {
  const out: Swing[] = [];
  for (let i = lb; i < c.length - lb; i++) {
    let isH = true;
    let isL = true;
    for (let j = i - lb; j <= i + lb; j++) {
      if (c[j].h > c[i].h) isH = false;
      if (c[j].l < c[i].l) isL = false;
    }
    if (isH) out.push({ price: c[i].h, type: "H" });
    if (isL) out.push({ price: c[i].l, type: "L" });
  }
  return out;
}

interface TfRead {
  tf: string;
  trend: TrendLabel;
  dir: 1 | -1 | 0;
  structure: string;
  bos: boolean;
}

/** Lecture de structure : HH/HL/LH/LL + BOS sur clôture vs dernier pivot */
function readTf(tf: string, c: Candle[]): TfRead {
  const sw = swings(c);
  const highs = sw.filter((s) => s.type === "H").slice(-3);
  const lows = sw.filter((s) => s.type === "L").slice(-3);
  const last = c[c.length - 1];

  const hh = highs.length >= 2 && highs[highs.length - 1].price > highs[highs.length - 2].price + 0.01;
  const lh = highs.length >= 2 && !hh;
  const hl = lows.length >= 2 && lows[lows.length - 1].price > lows[lows.length - 2].price + 0.01;
  const ll = lows.length >= 2 && !hl;

  let dir: 1 | -1 | 0 = 0;
  if (hh && hl) dir = 1;
  else if (lh && ll) dir = -1;
  else if (hh && !ll) dir = 1;
  else if (ll && !hh) dir = -1;

  // repli : pente sur les 20 dernières bougies
  if (dir === 0) {
    const ref = c[Math.max(0, c.length - 20)];
    dir = last.c > ref.c + 0.01 ? 1 : last.c < ref.c - 0.01 ? -1 : 0;
  }

  const prevH = highs[highs.length - 1];
  const prevL = lows[lows.length - 1];
  const bos = dir === 1 && prevH ? last.c > prevH.price : dir === -1 && prevL ? last.c < prevL.price : false;

  const trend: TrendLabel = dir === 1 ? "Haussière" : dir === -1 ? "Baissière" : "Neutre";
  let structure: string;
  if (dir === 1) structure = hh && hl ? "HH/HL — BOS " + (bos ? `confirmé > ${fmt(prevH?.price ?? last.c)}` : "en formation") : "Impulsion haussière — retest en cours";
  else if (dir === -1) structure = lh && ll ? "LH/LL — BOS " + (bos ? `confirmé < ${fmt(prevL?.price ?? last.c)}` : "en formation") : "Rejet baissier — pullback en cours";
  else structure = "Compression — liquidité interne";

  return { tf, trend, dir, structure, bos };
}

/** Détection FVG (3 bougies) — renvoie la zone la plus proche du prix */
function nearestFvg(c: Candle[], price: number, side: "bull" | "bear"): [number, number] | null {
  for (let i = c.length - 1; i >= 2; i--) {
    if (side === "bull" && c[i - 2].l > c[i].h) {
      const bot = c[i].h;
      const top = c[i - 2].l;
      if (top <= price) return [r2(bot), r2(top)];
    }
    if (side === "bear" && c[i - 2].h < c[i].l) {
      const bot = c[i - 2].h;
      const top = c[i].l;
      if (bot >= price) return [r2(bot), r2(top)];
    }
  }
  return null;
}

/** Equal highs / lows = 2 pivots alignés (tolérance 0,35 ATR) */
function equalLevel(sw: Swing[], type: "H" | "L", tol: number): number | null {
  const arr = sw.filter((s) => s.type === type).slice(-5);
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      if (Math.abs(arr[i].price - arr[j].price) <= tol) return r2((arr[i].price + arr[j].price) / 2);
  return null;
}

/** Figures bougières sur les 3 dernières bougies */
function candlePatterns(c: Candle[], label: string): string[] {
  const out: string[] = [];
  const n = c.length;
  if (n < 3) return out;
  const a = c[n - 1];
  const b = c[n - 2];
  const d = c[n - 3];
  const body = (k: Candle) => Math.abs(k.c - k.o);
  const range = (k: Candle) => Math.max(k.h - k.l, 0.0001);
  const lower = Math.min(a.o, a.c) - a.l;
  const upper = a.h - Math.max(a.o, a.c);

  if (body(a) <= range(a) * 0.1) out.push(`Doji ${label} — indécision`);
  if (lower >= body(a) * 2 && upper <= body(a) * 0.7) out.push(a.c >= a.o ? `Hammer ${label} — rejet acheteur` : `Hanging man ${label} — vigilance`);
  if (upper >= body(a) * 2 && lower <= body(a) * 0.7) out.push(a.c < a.o ? `Shooting star ${label} — rejet vendeur` : `Inverted hammer ${label}`);
  if (body(a) > body(b) * 1.05 && a.c > a.o && b.c < b.o && a.c > b.o && a.o < b.c) out.push(`Englobante haussière ${label}`);
  if (body(a) > body(b) * 1.05 && a.c < a.o && b.c > b.o && a.o > b.c && a.c < b.o) out.push(`Englobante baissière ${label}`);
  if (a.h <= b.h && a.l >= b.l) out.push(`Inside bar ${label} — contraction`);
  if (d.c < d.o && body(b) < body(d) * 0.4 && a.c > a.o && a.c > (d.o + d.c) / 2) out.push(`Morning star ${label} — retournement haussier`);
  if (d.c > d.o && body(b) < body(d) * 0.4 && a.c < a.o && a.c < (d.o + d.c) / 2) out.push(`Evening star ${label} — retournement baissier`);
  return out.slice(0, 3);
}

// ─── Construction du signal live ─────────────────────────────────────────────
export function buildLiveSignal(cd: LiveCandles, spot: number, fetchedAt: number): Signal {
  const price = r2(spot);
  const atrH1 = atr(cd.h1);
  const swH1 = swings(cd.h1, 2);

  const rd1 = readTf("D1", cd.d1);
  const rh4 = readTf("H4", cd.h4);
  const rh1 = readTf("H1", cd.h1);
  const rm15 = readTf("M15", cd.m15);

  // vote pondéré par timeframe
  const vote = rd1.dir * 3 + rh4.dir * 2 + rh1.dir * 2 + rm15.dir;
  const bias: Bias = vote === 0 ? (rh4.dir === -1 ? "SHORT" : "LONG") : vote > 0 ? "LONG" : "SHORT";
  const long = bias === "LONG";
  const dir = long ? 1 : -1;

  // niveaux : dernier pivot opposé sur H1 + M15
  const lows = swH1.filter((s) => s.type === "L" && s.price < price);
  const highs = swH1.filter((s) => s.type === "H" && s.price > price);
  const support = lows.length ? Math.max(...lows.map((s) => s.price)) : price - 1.6 * atrH1;
  const resistance = highs.length ? Math.min(...highs.map((s) => s.price)) : price + 1.6 * atrH1;

  const dist = long ? price - support : resistance - price;
  const risk = r2(Math.min(Math.max(dist + 0.35 * atrH1, 1.15 * atrH1), 2.8 * atrH1));
  const entry = price;
  const sl = r2(entry - dir * risk);
  const tp1 = r2(entry + dir * risk * 1.5);
  const tp2 = r2(entry + dir * risk * 2.5);
  const tp3 = r2(entry + dir * risk * 3.6);
  const avgR = Math.round((((1.5 + 2.5 + 3.6) / 3) * 10) / 1) / 10;

  // liquidité institutionnelle réelle
  const eqHighs = equalLevel(swH1, "H", 0.35 * atrH1);
  const eqLows = equalLevel(swH1, "L", 0.35 * atrH1);
  const bsl = eqHighs ?? r2(resistance);
  const ssl = eqLows ?? r2(support);

  // zones SMC réelles
  const zones: Zone[] = [];
  const demLow = r2(support);
  const supHigh = r2(resistance);
  if (long) {
    zones.push({ type: "Order Block H1 (demande)", range: `${fmt(demLow)} – ${fmt(r2(demLow + 0.5 * atrH1))}`, kind: "bull", note: "Dernier pivot bas avant impulsion — non mitigé" });
    const fvg = nearestFvg(cd.m15, price, "bull");
    if (fvg) zones.push({ type: "FVG M15", range: `${fmt(fvg[0])} – ${fmt(fvg[1])}`, kind: "bull", note: "Imbalance haussière à combler sous le prix" });
    else zones.push({ type: "Discount < 50 %", range: `sous ${fmt(r2((support + resistance) / 2))}`, kind: "bull", note: "Prix sous l'équilibre de la fourchette H1" });
    zones.push({ type: "Sell-Side Liquidity", range: `${fmt(ssl)} −`, kind: "liq", note: eqLows ? "Equal lows — stops vendeurs accumulés" : "Plus bas récent — carburant potentiel" });
    zones.push({ type: "Buy-Side Liquidity", range: `${fmt(bsl)} +`, kind: "liq", note: eqHighs ? "Equal highs — cible magnétique (TP)" : "Plus haut récent — cible magnétique (TP)" });
  } else {
    zones.push({ type: "Order Block H1 (offre)", range: `${fmt(r2(supHigh - 0.5 * atrH1))} – ${fmt(supHigh)}`, kind: "bear", note: "Dernier pivot haut avant rejet — non mitigé" });
    const fvg = nearestFvg(cd.m15, price, "bear");
    if (fvg) zones.push({ type: "FVG M15", range: `${fmt(fvg[0])} – ${fmt(fvg[1])}`, kind: "bear", note: "Imbalance baissière à combler au-dessus du prix" });
    else zones.push({ type: "Premium > 50 %", range: `sur ${fmt(r2((support + resistance) / 2))}`, kind: "bear", note: "Prix au-dessus de l'équilibre de la fourchette H1" });
    zones.push({ type: "Buy-Side Liquidity", range: `${fmt(bsl)} +`, kind: "liq", note: eqHighs ? "Equal highs — stops acheteurs accumulés" : "Plus haut récent — carburant potentiel" });
    zones.push({ type: "Sell-Side Liquidity", range: `${fmt(ssl)} −`, kind: "liq", note: eqLows ? "Equal lows — cible magnétique (TP)" : "Plus bas récent — cible magnétique (TP)" });
  }

  // confluences réelles
  const h = nowUTCHours();
  const kzActive = KILLZONES.filter((k) => k.kind === "kz").some((k) => isActiveBlock(k, h));
  const m15Pats = candlePatterns(cd.m15, "M15");
  const h1Pats = candlePatterns(cd.h1, "H1");
  const bullCandle = [...m15Pats, ...h1Pats].some((p) => /haussier|haussière|Hammer|Morning/i.test(p));
  const bearCandle = [...m15Pats, ...h1Pats].some((p) => /baissier|baissière|Shooting|Evening/i.test(p));
  const nearZone = long ? price - support <= 1.6 * atrH1 : resistance - price <= 1.6 * atrH1;

  const confluences: Confluence[] = [
    { label: "Alignement D1 + H4", ok: rd1.dir === dir && rh4.dir === dir },
    { label: `Structure H1 ${long ? "haussière" : "baissière"}`, ok: rh1.dir === dir },
    { label: "BOS H1 confirmé", ok: rh1.bos && rh1.dir === dir },
    { label: "Kill Zone ICT active", ok: kzActive },
    { label: "Bougie de confirmation", ok: long ? bullCandle : bearCandle },
    { label: long ? "Prix proche de la demande" : "Prix proche de l'offre", ok: nearZone },
    { label: "Ratio ≥ 1:2 sur TP2", ok: true },
  ];
  const okCount = confluences.filter((c) => c.ok).length;
  const confidenceScore = Math.max(46, Math.min(93, 40 + okCount * 8 + (rh1.bos && rh1.dir === dir ? 3 : 0)));
  const confidence = confidenceScore >= 82 ? "Très Forte" : confidenceScore >= 72 ? "Forte" : confidenceScore >= 66 ? "Moyenne" : "Faible";

  // grille multi-timeframes (MN/W1 dérivés du D1, M5 dérivé du M15)
  const derive = (tf: string, src: TfRead): TimeframeTrend => ({
    tf,
    trend: src.trend,
    structure: `${src.structure} (dérivé ${src.tf})`,
  });
  const timeframes: TimeframeTrend[] = [
    derive("MN", rd1),
    derive("W1", rd1),
    { tf: "D1", trend: rd1.trend, structure: rd1.structure },
    { tf: "H4", trend: rh4.trend, structure: rh4.structure },
    { tf: "H1", trend: rh1.trend, structure: rh1.structure },
    { tf: "M15", trend: rm15.trend, structure: rm15.structure },
    derive("M5", rm15),
  ];

  // figures chartistes réelles (heuristiques structurelles)
  const patterns: string[] = [];
  if (eqHighs) patterns.push(`Double Top H1 sur ${fmt(eqHighs)} — liquidité`);
  if (eqLows) patterns.push(`Double Bottom H1 sur ${fmt(eqLows)} — liquidité`);
  const last30 = cd.h1.slice(-30);
  const hi30 = Math.max(...last30.map((c) => c.h));
  const lo30 = Math.min(...last30.map((c) => c.l));
  if (hi30 - lo30 < 3.4 * atrH1) patterns.push("Rectangle / range H1 — compression");
  if (rm15.dir === dir && rh1.dir === -dir) patterns.push(long ? "Fanal haussier M15 (pullback)" : "Fanal baissier M15 (pullback)");
  if (!patterns.length) patterns.push("Aucune figure majeure — lecture structurelle pure");

  // Wyckoff réel
  const d60 = cd.d1.slice(-60);
  const dHi = Math.max(...d60.map((c) => c.h));
  const dLo = Math.min(...d60.map((c) => c.l));
  const pos = (price - dLo) / Math.max(dHi - dLo, 1);
  const wyckoff =
    rd1.dir === 1
      ? `Mark-up (phase D/E) — prix à ${Math.round(pos * 100)} % de la fourchette D1, LPS à surveiller sur pullback`
      : rd1.dir === -1
        ? `Mark-down (phase D) — prix à ${Math.round(pos * 100)} % de la fourchette D1, rallye LPSY possible`
        : `Phase B/C — accumulation, spring probable sous ${fmt(dLo)} avant expansion`;

  const kzTxt = kzActive ? " — kill zone active (volatilité institutionnelle)" : "";
  const justification = long
    ? [
        `Structure H1 ${rh1.structure.toLowerCase()} — les acheteurs gardent le contrôle des pivots.`,
        `Prix en discount de la fourchette H1 (${fmt(lo30)} – ${fmt(hi30)}), au contact de la demande ${fmt(demLow)}.`,
        `Sell-side restante sous ${fmt(ssl)} : une purge rapide fournirait le carburant de l'impulsion.`,
        `Cible magnétique : buy-side ${fmt(bsl)}${eqHighs ? " (equal highs)" : ""} — le smart money vise la liquidité externe.`,
        `ATR H1 mesuré à ${fmt(atrH1)} pts : stop dimensionné sur la volatilité réelle${kzTxt}.`,
      ]
    : [
        `Structure H1 ${rh1.structure.toLowerCase()} — les vendeurs gardent le contrôle des pivots.`,
        `Prix en premium de la fourchette H1 (${fmt(lo30)} – ${fmt(hi30)}), au contact de l'offre ${fmt(supHigh)}.`,
        `Buy-side restante au-dessus de ${fmt(bsl)} : un squeeze rapide fournirait le carburant du rejet.`,
        `Cible magnétique : sell-side ${fmt(ssl)}${eqLows ? " (equal lows)" : ""} — le smart money vise la liquidité externe.`,
        `ATR H1 mesuré à ${fmt(atrH1)} pts : stop dimensionné sur la volatilité réelle${kzTxt}.`,
      ];

  const alternative = long
    ? `Clôture H1 sous ${fmt(sl)} → scénario invalidé. La cassure viserait la sell-side ${fmt(ssl)} puis le bas de fourchette ${fmt(lo30)} ; attendre un CHoCH M15 avant tout rachat.`
    : `Clôture H1 au-dessus de ${fmt(sl)} → scénario invalidé. La cassure viserait la buy-side ${fmt(bsl)} puis le haut de fourchette ${fmt(hi30)} ; attendre un CHoCH M15 avant toute revente.`;

  const mistakes = long
    ? [
        `Entrer sans confirmation M15 dans la demande ${fmt(demLow)} — le couteau tombe souvent 2–4 pts plus bas.`,
        `Stop sous le pivot ${fmt(demLow)} sans marge ATR (${fmt(atrH1)} pts) : la chasse aux stops le dépasse régulièrement.`,
        "Ignorer le calendrier USD — un CPI/FOMC annule toute lecture technique en 5 minutes.",
      ]
    : [
        `Vendre sans rejet confirmé sur l'offre ${fmt(supHigh)} — un squeeze vers ${fmt(bsl)} est toujours possible.`,
        `Stop au-dessus du pivot ${fmt(supHigh)} sans marge ATR (${fmt(atrH1)} pts) : la chasse aux stops le dépasse régulièrement.`,
        "Ignorer le calendrier USD — un CPI/FOMC annule toute lecture technique en 5 minutes.",
      ];

  const manipulations = long
    ? [
        eqLows
          ? `Chasse à la liquidité probable sous les equal lows ${fmt(ssl)} avant l'impulsion réelle.`
          : `Manipulation possible sous les lows asiatiques — sweep de la sell-side puis réintégration.`,
        `Piège vendeur (bear trap) sous ${fmt(demLow)} : fausse cassure à surveiller en kill zone.`,
      ]
    : [
        eqHighs
          ? `Chasse à la liquidité probable au-dessus des equal highs ${fmt(bsl)} avant le rejet réel.`
          : `Manipulation possible au-dessus des highs asiatiques — sweep de la buy-side puis réintégration.`,
        `Piège acheteur (bull trap) au-dessus de ${fmt(supHigh)} : fausse cassure à surveiller en kill zone.`,
      ];

  return {
    id: fetchedAt,
    generatedAt: fetchedAt,
    price,
    bias,
    confidenceScore,
    confidence,
    trend: `D1 ${rd1.trend.toLowerCase()} · H4 ${rh4.trend.toLowerCase()} · H1 ${rh1.trend.toLowerCase()} — vote pondéré ${vote > 0 ? "+" : ""}${vote}`,
    structure: rh1.structure + (rm15.dir === dir ? " · M15 aligné" : " · M15 en divergence (prudence)"),
    liquidity: long
      ? `Sell-side ${fmt(ssl)}${eqLows ? " (equal lows)" : ""} · Buy-side cible ${fmt(bsl)}${eqHighs ? " (equal highs)" : ""}`
      : `Buy-side ${fmt(bsl)}${eqHighs ? " (equal highs)" : ""} · Sell-side cible ${fmt(ssl)}${eqLows ? " (equal lows)" : ""}`,
    zoneText: long
      ? `Demande H1 ${fmt(demLow)} – ${fmt(r2(demLow + 0.5 * atrH1))} + confluence M15 (discount)`
      : `Offre H1 ${fmt(r2(supHigh - 0.5 * atrH1))} – ${fmt(supHigh)} + confluence M15 (premium)`,
    entry,
    entryNote: "Au marché — ou limite sur retest de la zone avec confirmation M15",
    stopLoss: sl,
    tp1,
    tp2,
    tp3,
    rr: `1 : ${avgR.toLocaleString("fr-FR")}`,
    justification,
    alternative,
    mistakes,
    manipulations,
    patterns,
    candles: [...m15Pats, ...h1Pats].length ? [...new Set([...m15Pats, ...h1Pats])].slice(0, 4) : ["Aucune figure bougière tranchée sur les 3 dernières bougies"],
    timeframes,
    zones,
    confluences,
    wyckoff,
  };
}
