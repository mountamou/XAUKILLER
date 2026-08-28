import React, { useState } from "react";
import { IconCheck, IconCopy, IconPackage, IconPhone, IconTerminal, IconX } from "./ui";

export interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface Props {
  open: boolean;
  onClose: () => void;
  installEvt: BIPEvent | null;
  onToast: (msg: string) => void;
}

const Cmd: React.FC<{ cmd: string; note?: string; onToast: (m: string) => void }> = ({ cmd, note, onToast }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = cmd;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
    onToast("Commande copiée");
  };
  return (
    <div className="group rounded-lg border border-[#232c3b] bg-[#0b0e13] transition-colors hover:border-[#2d3850]">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <code className="font-mono text-[11px] leading-snug text-[#f6d489]">$ {cmd}</code>
        <button
          onClick={copy}
          aria-label={`Copier ${cmd}`}
          className={`shrink-0 rounded-md border p-1.5 transition-all duration-200 active:scale-90 ${
            copied ? "border-[#2fd08c]/50 bg-[#2fd08c]/15 text-[#5fe3ac]" : "border-[#232c3b] text-[#8b95a7] hover:border-[#e6b450]/40 hover:text-[#f6d489]"
          }`}
        >
          {copied ? <IconCheck size={12} /> : <IconCopy size={12} />}
        </button>
      </div>
      {note && <div className="border-t border-[#232c3b] px-3 py-1.5 text-[10px] leading-snug text-[#5c6578]">{note}</div>}
    </div>
  );
};

const AppSheet: React.FC<Props> = ({ open, onClose, installEvt, onToast }) => {
  const [installing, setInstalling] = useState(false);
  const standalone =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true);

  if (!open) return null;

  const triggerInstall = async () => {
    if (!installEvt) return;
    setInstalling(true);
    await installEvt.prompt();
    const choice = await installEvt.userChoice;
    setInstalling(false);
    onToast(choice.outcome === "accepted" ? "Installation lancée — voir la notification" : "Installation annulée");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />
      <div className="toast-in relative max-h-[88dvh] w-full max-w-[420px] overflow-y-auto no-scrollbar rounded-t-2xl border-t border-x border-[#2d3850] bg-[#10151f] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-20px_60px_rgba(0,0,0,0.65)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#2d3850]" />
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="font-disp text-[13px] font-bold uppercase tracking-[0.14em] text-[#f6d489]">Installer / APK</div>
            <div className="mt-0.5 text-[11px] text-[#8b95a7]">AURUM IQ sur votre appareil Android</div>
          </div>
          <button onClick={onClose} className="rounded-lg border border-[#232c3b] p-2 text-[#8b95a7] transition-colors hover:text-[#e9edf3]" aria-label="Fermer">
            <IconX size={14} />
          </button>
        </div>

        {/* ── 1. Installation directe (PWA) ── */}
        <section className="rounded-xl border border-[#e6b450]/30 bg-gradient-to-br from-[#e6b450]/[0.08] to-transparent p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#f6d489]">
            <IconPhone size={13} /> 1 · Sur ce téléphone — immédiat
          </div>
          {standalone ? (
            <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#2fd08c]/40 bg-[#2fd08c]/10 px-3 py-2.5 text-[12.5px] font-semibold text-[#5fe3ac]">
              <IconCheck size={15} /> Application déjà installée en plein écran
            </div>
          ) : installEvt ? (
            <button
              onClick={triggerInstall}
              disabled={installing}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#e6b450] py-3 text-[13px] font-bold text-[#0b0e13] shadow-[0_6px_24px_rgba(230,180,80,0.3)] transition-all duration-200 hover:bg-[#f6d489] active:scale-[0.98] disabled:opacity-60"
            >
              <IconPackage size={16} className={installing ? "animate-pulse" : ""} />
              {installing ? "Installation…" : "Installer l'application"}
            </button>
          ) : (
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-[#c4ccda]">
              <li className="flex gap-2">
                <span className="font-mono font-bold text-[#f6d489]">A.</span>
                <span>
                  <span className="font-semibold text-[#e9edf3]">Chrome Android</span> : menu <span className="font-mono text-[#f6d489]">⋮</span> →
                  « Installer l'application » (ou « Ajouter à l'écran d'accueil »)
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-mono font-bold text-[#f6d489]">B.</span>
                <span>
                  <span className="font-semibold text-[#e9edf3]">iPhone / Safari</span> : bouton Partager → « Sur l'écran d'accueil »
                </span>
              </li>
            </ul>
          )}
          <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#8b95a7]">
            Plein écran, icône dorée sur l'accueil, démarrage instantané et consultation <span className="text-[#e9edf3]">hors-ligne</span> du dernier signal (service worker intégré).
          </p>
        </section>

        {/* ── 2. APK via Capacitor ── */}
        <section className="mt-4 rounded-xl border border-[#232c3b] bg-[#121720] p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">
            <IconTerminal size={13} /> 2 · Vrai fichier APK — Capacitor préconfiguré
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-[#8b95a7]">
            Sur un ordinateur avec <span className="text-[#e9edf3]">Node.js + Android Studio</span>, le projet est déjà câblé
            (<span className="font-mono text-[11px] text-[#f6d489]">com.aurum.iq</span>) :
          </p>
          <div className="mt-3 space-y-2">
            <Cmd cmd="npm install && npm run build" note="Compile l'app dans dist/" onToast={onToast} />
            <Cmd cmd="npx cap add android" note="Première fois uniquement — crée le projet Android natif" onToast={onToast} />
            <Cmd cmd="npx cap sync android" note="Copie le build web vers Android" onToast={onToast} />
            <Cmd cmd="cd android && ./gradlew assembleDebug" note="Windows : gradlew.bat assembleDebug" onToast={onToast} />
          </div>
          <div className="mt-3 rounded-lg border border-[#2fd08c]/35 bg-[#2fd08c]/[0.07] px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5fe3ac]">APK généré</div>
            <code className="mt-1 block break-all font-mono text-[10.5px] leading-snug text-[#c4ccda]">
              android/app/build/outputs/apk/debug/app-debug.apk
            </code>
            <div className="mt-1.5 text-[10.5px] leading-snug text-[#8b95a7]">
              Transférez le fichier sur le téléphone → autorisez « Sources inconnues » → installez.
            </div>
          </div>
          <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#5c6578]">
            Alternative visuelle : <span className="font-mono text-[#f6d489]">npx cap open android</span> puis dans Android Studio
            <span className="text-[#8b95a7]"> Build → Build APK(s)</span>.
          </p>
        </section>

        {/* ── 3. APK signé ── */}
        <section className="mt-4 rounded-xl border border-[#232c3b] bg-[#121720] p-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b95a7]">3 · APK signé (Play Store / distribution)</div>
          <div className="mt-3 space-y-2">
            <Cmd cmd="keytool -genkey -v -keystore aurum-iq.keystore -alias aurum-iq -keyalg RSA -keysize 2048 -validity 10000" note="Crée le keystore — à conserver précieusement" onToast={onToast} />
            <Cmd cmd="cd android && ./gradlew assembleRelease" note="Configurez signingConfigs dans app/build.gradle" onToast={onToast} />
          </div>
          <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#5c6578]">
            Le guide complet (prérequis SDK, signature, publication AAB) est dans le fichier
            <span className="font-mono text-[#f6d489]"> APK-GUIDE.md</span> à la racine du projet.
          </p>
        </section>

        <button onClick={onClose} className="mt-4 w-full rounded-xl border border-[#232c3b] py-3 text-[13px] font-semibold text-[#8b95a7] transition-colors hover:text-[#e9edf3]">
          Fermer
        </button>
      </div>
    </div>
  );
};

export default AppSheet;
