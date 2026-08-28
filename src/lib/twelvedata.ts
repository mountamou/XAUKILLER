// ─── Client API Twelve Data — XAU/USD ─────────────────────────────────────────
// Doc : https://twelvedata.com/docs
// Le symbole métal est "XAU/USD". Les erreurs sont renvoyées en HTTP 200 avec
// { status: "error", code, message } — il faut donc inspecter le corps JSON.
// Plan gratuit : 8 crédits/min, 800 crédits/jour (1 crédit / appel ci-dessous).

export const TD_SYMBOL = "XAU/USD";
const BASE = "https://api.twelvedata.com";

export class TdError extends Error {
  code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

export interface Candle {
  t: number; // timestamp ms
  o: number;
  h: number;
  l: number;
  c: number;
}

interface TdRaw {
  status?: string;
  code?: number;
  message?: string;
  price?: string;
  open?: string;
  high?: string;
  low?: string;
  close?: string;
  previous_close?: string;
  change?: string;
  percent_change?: string;
  values?: { datetime: string; open: string; high: string; low: string; close: string }[];
}

async function tdGet(path: string, params: Record<string, string>, apiKey: string): Promise<TdRaw> {
  const qs = new URLSearchParams({ ...params, symbol: TD_SYMBOL, format: "JSON", apikey: apiKey });
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}?${qs.toString()}`);
  } catch {
    throw new TdError(0, "Réseau/CORS indisponible — vérifiez votre connexion.");
  }
  let body: TdRaw;
  try {
    body = (await res.json()) as TdRaw;
  } catch {
    throw new TdError(0, `Réponse illisible du serveur (HTTP ${res.status}).`);
  }
  if (body.status === "error" || body.code) {
    const code = body.code ?? res.status ?? 500;
    if (code === 401) throw new TdError(401, "Clé API invalide ou expirée.");
    if (code === 402) throw new TdError(402, "Endpoint réservé aux plans payants.");
    if (code === 429) throw new TdError(429, "Limite de crédits API atteinte (8/min) — patientez 60 s.");
    if (code === 404) throw new TdError(404, "Symbole introuvable — XAU/USD indisponible sur ce plan ?");
    throw new TdError(code, body.message ?? "Erreur Twelve Data inconnue.");
  }
  return body;
}

/** 1 crédit — prix spot instantané */
export async function tdPrice(apiKey: string): Promise<number> {
  const b = await tdGet("/price", {}, apiKey);
  const p = parseFloat(b.price ?? "");
  if (!Number.isFinite(p)) throw new TdError(500, "Prix invalide renvoyé par l'API.");
  return p;
}

export interface TdQuote {
  price: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  change: number;
  changePct: number;
}

/** 1 crédit — quote complète (OHLC du jour + variation) */
export async function tdQuote(apiKey: string): Promise<TdQuote> {
  const b = await tdGet("/quote", {}, apiKey);
  const num = (v?: string) => {
    const n = parseFloat(v ?? "");
    return Number.isFinite(n) ? n : 0;
  };
  return {
    price: num(b.close || b.price),
    open: num(b.open),
    high: num(b.high),
    low: num(b.low),
    prevClose: num(b.previous_close),
    change: num(b.change),
    changePct: num(b.percent_change),
  };
}

export type TdInterval = "5min" | "15min" | "1h" | "4h" | "1day";

/** 1 crédit — série de bougies (renvoyées triées ASC) */
export async function tdTimeSeries(apiKey: string, interval: TdInterval, outputsize = 96): Promise<Candle[]> {
  const b = await tdGet("/time_series", { interval, outputsize: String(outputsize) }, apiKey);
  const vals = b.values ?? [];
  const out: Candle[] = [];
  for (const v of vals) {
    const o = parseFloat(v.open);
    const h = parseFloat(v.high);
    const l = parseFloat(v.low);
    const c = parseFloat(v.close);
    if (![o, h, l, c].every(Number.isFinite)) continue;
    out.push({ t: Date.parse(v.datetime.replace(" ", "T")) || 0, o, h, l, c });
  }
  out.sort((a, b) => a.t - b.t);
  if (out.length < 20) throw new TdError(500, "Série trop courte renvoyée par l'API.");
  return out;
}

/** Rafraîchissement complet = 4 crédits : M15 + H1 + H4 + D1 */
export interface LiveCandles {
  m15: Candle[];
  h1: Candle[];
  h4: Candle[];
  d1: Candle[];
}

export async function tdFetchAll(apiKey: string): Promise<LiveCandles> {
  const [m15, h1, h4, d1] = await Promise.all([
    tdTimeSeries(apiKey, "15min", 96),
    tdTimeSeries(apiKey, "1h", 120),
    tdTimeSeries(apiKey, "4h", 120),
    tdTimeSeries(apiKey, "1day", 90),
  ]);
  return { m15, h1, h4, d1 };
}
