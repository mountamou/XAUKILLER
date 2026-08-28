import React, { useEffect, useState } from "react";
import { tdPrice, TdError } from "../lib/twelvedata";
import { fmt } from "../lib/engine";
import { IconExt, IconKey, IconWifi, IconX } from "./ui";

interface Props {
  open: boolean;
  onClose: () => void;
  apiKey: string;
  mode: "sim" | "live";
  onSave: (key: string, mode: "sim" | "live") => void;
  onTestResult: (msg: string, ok: boolean) => void;
}

const SettingsSheet: React.FC<Props> = ({ open, onClose, apiKey, mode, onSave, onTestResult }) => {
  const [key, setKey] = useState(apiKey);
  const [show, setShow] = useState(false);
  const [m, setM] = useState<"sim" | "live">(mode);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ msg: string; ok: boolean } | null>(null);

  useEffect(() => {
    setKey(apiKey);
    setM(mode);
    setResult(null);
    setShow(false);
  }, [open, apiKey, mode]);

  if (!open) return null;

  const test = async () => {
    const k = key.trim();
    if (!k) {
      setResult({ msg: "Saisissez d'abord votre clé API.", ok: false });
      return;
    }
    setTesting(true);
    setResult(null);
    try {
      const p = await tdPrice(k);
      setResult({ msg: `Connexion OK — XAU/USD spot : ${fmt(p)}`, ok: true });
      onTestResult(`Connecté à Twelve Data · spot ${fmt(p)}`, true);
    } catch (e) {
      const msg = e instanceof TdError ? e.message : "Erreur inattendue lors du test.";
      setResult({ msg, ok: false });
    } finally {
      setTesting(false);
    }
  };

  const canLive = key.trim().length > 8;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />
      <div className="toast-in relative w-full max-w-[420px] rounded-t-2xl border-t border-x border-[#2d3850] bg-[#10151f] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-20px_60px_rgba(0,0,0,0.65)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#2d3850]" />
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="font-disp text-[13px] font-bold uppercase tracking-[0.14em] text-[#f6d489]">Flux de données</div>
            <div className="mt-0.5 text-[11px] text-[#8b95a7]">Twelve Data · XAU/USD temps réel</div>
          </div>
          <button onClick={onClose} className="rounded-lg border border-[#232c3b] p-2 text-[#8b95a7] transition-colors hover:text-[#e9edf3]" aria-label="Fermer les réglages">
            <IconX size={14} />
          </button>
        </div>

        {/* Mode */}
        <div className="mb-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => setM("sim")}
            className={`rounded-xl border p-3 text-left transition-all duration-200 ${m === "sim" ? "border-[#e6b450]/60 bg-[#e6b450]/10" : "border-[#232c3b] bg-[#121720] hover:border-[#2d3850]"}`}
          >
            <div className={`text-[11px] font-bold uppercase tracking-[0.12em] ${m === "sim" ? "text-[#f6d489]" : "text-[#8b95a7]"}`}>Simulation</div>
            <div className="mt-1 text-[10.5px] leading-snug text-[#5c6578]">Moteur pédagogique, aucune clé requise</div>
          </button>
          <button
            onClick={() => setM("live")}
            disabled={!canLive}
            className={`rounded-xl border p-3 text-left transition-all duration-200 disabled:opacity-40 ${m === "live" ? "border-[#2fd08c]/60 bg-[#2fd08c]/10" : "border-[#232c3b] bg-[#121720] hover:border-[#2d3850]"}`}
          >
            <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] ${m === "live" ? "text-[#5fe3ac]" : "text-[#8b95a7]"}`}>
              <IconWifi size={12} /> Live Twelve Data
            </div>
            <div className="mt-1 text-[10.5px] leading-snug text-[#5c6578]">Bougies réelles M15/H1/H4/D1</div>
          </button>
        </div>
        {!canLive && m === "sim" && (
          <p className="-mt-2 mb-3 text-[10.5px] text-[#5c6578]">Le mode Live sera disponible après saisie d'une clé API valide.</p>
        )}

        {/* Clé */}
        <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">
          <IconKey size={12} /> Clé API Twelve Data
        </label>
        <div className="flex gap-2">
          <input
            type={show ? "text" : "password"}
            value={key}
            onChange={(e) => {
              setKey(e.target.value);
              setResult(null);
            }}
            placeholder="ex. a1b2c3d4e5f6g7h8"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-xl border border-[#2d3850] bg-[#0b0e13] px-3.5 py-3 font-mono text-[12.5px] text-[#e9edf3] placeholder:text-[#3d4759] focus:border-[#e6b450]/60 focus:outline-none focus:ring-1 focus:ring-[#e6b450]/30"
          />
          <button
            onClick={() => setShow((s) => !s)}
            className="rounded-xl border border-[#2d3850] px-3 font-mono text-[10px] font-bold text-[#8b95a7] transition-colors hover:text-[#e9edf3]"
          >
            {show ? "MASQUER" : "VOIR"}
          </button>
        </div>
        <p className="mt-1.5 text-[10px] leading-relaxed text-[#5c6578]">
          Stockée uniquement dans ce navigateur (localStorage) — jamais envoyée ailleurs qu'à api.twelvedata.com.
        </p>

        {/* Test */}
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={test}
            disabled={testing}
            className="flex items-center gap-2 rounded-xl border border-[#2fd08c]/45 bg-[#2fd08c]/10 px-4 py-2.5 text-[12px] font-bold text-[#5fe3ac] transition-all duration-200 hover:bg-[#2fd08c]/20 active:scale-[0.97] disabled:opacity-50"
          >
            <IconWifi size={14} className={testing ? "animate-pulse" : ""} />
            {testing ? "Test en cours…" : "Tester la connexion"}
          </button>
          <a
            href="https://twelvedata.com/account/api-keys"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-[#232c3b] px-3.5 py-2.5 text-[11.5px] font-semibold text-[#8b95a7] transition-colors hover:border-[#2d3850] hover:text-[#e9edf3]"
          >
            Obtenir une clé <IconExt size={12} />
          </a>
        </div>
        {result && (
          <div
            className={`mt-2.5 rounded-lg border px-3 py-2 text-[11.5px] font-medium ${
              result.ok ? "border-[#2fd08c]/40 bg-[#2fd08c]/10 text-[#5fe3ac]" : "border-[#ff5c5c]/40 bg-[#ff5c5c]/10 text-[#ff8a8a]"
            }`}
          >
            {result.msg}
          </div>
        )}

        {/* Info crédits */}
        <div className="mt-4 rounded-xl border border-[#232c3b] bg-[#0d1119] p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#e6b450]">Consommation de crédits</div>
          <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#8b95a7]">
            <li>• Actualisation complète (M15+H1+H4+D1) : <span className="font-mono text-[#e9edf3]">4 crédits</span></li>
            <li>• Ticker spot (auto, 1×/min) : <span className="font-mono text-[#e9edf3]">1 crédit</span></li>
            <li>• Plan gratuit : <span className="font-mono text-[#e9edf3]">8 crédits/min · 800/jour</span></li>
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="rounded-xl border border-[#232c3b] px-4 py-3 text-[13px] font-semibold text-[#8b95a7] transition-colors hover:text-[#e9edf3]">
            Annuler
          </button>
          <button
            onClick={() => {
              const nextMode = canLive ? m : "sim";
              onSave(key.trim(), nextMode);
              onClose();
            }}
            className="flex-1 rounded-xl bg-[#e6b450] py-3 text-[13px] font-bold text-[#0b0e13] shadow-[0_6px_24px_rgba(230,180,80,0.3)] transition-all duration-200 hover:bg-[#f6d489] active:scale-[0.98]"
          >
            Enregistrer{canLive && m === "live" ? " · passer en Live" : ""}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsSheet;
