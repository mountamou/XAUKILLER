import React from "react";

// ─── Icônes SVG inline ────────────────────────────────────────────────────────
type IconProps = { size?: number; className?: string; strokeWidth?: number };
const base = (p: IconProps) => ({
  width: p.size ?? 18,
  height: p.size ?? 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: p.strokeWidth ?? 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: p.className,
});

export const IconIngot = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7 9h10l3 8a1.5 1.5 0 0 1-1.4 2H5.4A1.5 1.5 0 0 1 4 17l3-8Z" />
    <path d="M9.5 9 11 4.6A1.5 1.5 0 0 1 12.4 3.5h-.8A1.5 1.5 0 0 1 13 4.6L14.5 9" opacity="0" />
    <path d="M8.5 13.5h7" />
  </svg>
);
export const IconTarget = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" />
  </svg>
);
export const IconShield = (p: IconProps) => (
  <svg {...base(p)}><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3Z" /></svg>
);
export const IconClock = (p: IconProps) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
);
export const IconCalc = (p: IconProps) => (
  <svg {...base(p)}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7.5h7" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01" /></svg>
);
export const IconLayers = (p: IconProps) => (
  <svg {...base(p)}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></svg>
);
export const IconRadar = (p: IconProps) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12 18 6" /><circle cx="12" cy="12" r="0.8" fill="currentColor" /></svg>
);
export const IconCopy = (p: IconProps) => (
  <svg {...base(p)}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
);
export const IconRefresh = (p: IconProps) => (
  <svg {...base(p)}><path d="M21 12a9 9 0 1 1-2.6-6.3" /><path d="M21 3v6h-6" /></svg>
);
export const IconUp = (p: IconProps) => (
  <svg {...base(p)}><path d="M7 17 17 7" /><path d="M9 7h8v8" /></svg>
);
export const IconDown = (p: IconProps) => (
  <svg {...base(p)}><path d="M7 7l10 10" /><path d="M17 9v8H9" /></svg>
);
export const IconCheck = (p: IconProps) => (
  <svg {...base(p)}><path d="m4.5 12.5 5 5 10-11" /></svg>
);
export const IconX = (p: IconProps) => (
  <svg {...base(p)}><path d="m6 6 12 12M18 6 6 18" /></svg>
);
export const IconWarn = (p: IconProps) => (
  <svg {...base(p)}><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 10v4" /><path d="M12 17h.01" /></svg>
);
export const IconCal = (p: IconProps) => (
  <svg {...base(p)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>
);
export const IconBolt = (p: IconProps) => (
  <svg {...base(p)}><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" /></svg>
);
export const IconBook = (p: IconProps) => (
  <svg {...base(p)}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></svg>
);
export const IconArrowR = (p: IconProps) => (
  <svg {...base(p)}><path d="M4 12h16" /><path d="m14 6 6 6-6 6" /></svg>
);
export const IconFlag = (p: IconProps) => (
  <svg {...base(p)}><path d="M5 21V4" /><path d="M5 4h13l-2.5 4L18 12H5" /></svg>
);
export const IconGear = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z" />
  </svg>
);
export const IconKey = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 8.8-8.8" /><path d="M15 7l2.5 2.5" /><path d="M18 4l2 2" />
  </svg>
);
export const IconExt = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M20 14v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
  </svg>
);
export const IconWifi = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 12.5a10 10 0 0 1 14 0" /><path d="M8.5 15.5a5 5 0 0 1 7 0" /><path d="M12 19h.01" /><path d="M2 9a15 15 0 0 1 20 0" />
  </svg>
);
export const IconPackage = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /><path d="M7.5 5.5l9 5" />
  </svg>
);
export const IconPhone = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" />
  </svg>
);
export const IconTerminal = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m5 7 5 5-5 5" /><path d="M12.5 17H19" /><rect x="2" y="3" width="20" height="18" rx="2.5" opacity="0" /><path d="M3.5 5A1.5 1.5 0 0 1 5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19Z" />
  </svg>
);

// ─── Petits composants ────────────────────────────────────────────────────────
export const Chip: React.FC<{ children: React.ReactNode; tone?: "gold" | "long" | "short" | "warn" | "mute" | "panel" }> = ({
  children,
  tone = "panel",
}) => {
  const tones: Record<string, string> = {
    gold: "bg-[#e6b450]/10 text-[#f6d489] border-[#e6b450]/35",
    long: "bg-[#2fd08c]/10 text-[#5fe3ac] border-[#2fd08c]/35",
    short: "bg-[#ff5c5c]/10 text-[#ff8a8a] border-[#ff5c5c]/35",
    warn: "bg-[#f2a93b]/10 text-[#f2a93b] border-[#f2a93b]/35",
    mute: "bg-white/[0.04] text-[#8b95a7] border-white/10",
    panel: "bg-[#161d28] text-[#c4ccda] border-[#2d3850]",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
};

export const SectionTitle: React.FC<{ icon?: React.ReactNode; children: React.ReactNode; right?: React.ReactNode }> = ({
  icon,
  children,
  right,
}) => (
  <div className="mb-3 flex items-center justify-between">
    <div className="flex items-center gap-2">
      {icon && <span className="text-[#e6b450]">{icon}</span>}
      <h2 className="font-disp text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4ccda]">{children}</h2>
    </div>
    {right}
  </div>
);

// ─── Jauge de confiance (arc SVG) ─────────────────────────────────────────────
export const Gauge: React.FC<{ score: number; label: string }> = ({ score, label }) => {
  const R = 56;
  const C = Math.PI * R;
  const off = C * (1 - score / 100);
  const color = score >= 82 ? "#e6b450" : score >= 72 ? "#2fd08c" : score >= 66 ? "#f2a93b" : "#ff5c5c";
  return (
    <div className="relative flex flex-col items-center">
      <svg width="150" height="86" viewBox="0 0 150 86">
        <path d="M 19 80 A 56 56 0 0 1 131 80" fill="none" stroke="#232c3b" strokeWidth="10" strokeLinecap="round" />
        <path
          d="M 19 80 A 56 56 0 0 1 131 80"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={off}
          className="gauge-arc"
          style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
      </svg>
      <div className="absolute bottom-0 flex flex-col items-center">
        <span className="font-mono text-3xl font-bold leading-none" style={{ color }}>
          {score}
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b95a7]">/ 100</span>
      </div>
      <div className="mt-2 rounded-md border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color, borderColor: `${color}55`, background: `${color}14` }}>
        {label}
      </div>
    </div>
  );
};

// ─── Sparkline (courbe de capital en R) ───────────────────────────────────────
export const Sparkline: React.FC<{ data: number[]; height?: number }> = ({ data, height = 64 }) => {
  const w = 300;
  const min = Math.min(...data, 0);
  const max = Math.max(...data, 1);
  const x = (i: number) => (i / (data.length - 1)) * w;
  const y = (v: number) => height - 6 - ((v - min) / (max - min || 1)) * (height - 12);
  const pts = data.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const zeroY = y(0);
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ height }}>
      <line x1="0" x2={w} y1={zeroY} y2={zeroY} stroke="#2d3850" strokeDasharray="3 4" strokeWidth="1" />
      <polyline points={`0,${zeroY} ${pts} ${w},${zeroY}`} fill="rgba(230,180,80,0.10)" stroke="none" />
      <polyline points={pts} fill="none" stroke="#e6b450" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r="3.5" fill="#f6d489" />
    </svg>
  );
};

// ─── Mini sparkline de prix (ticker) ──────────────────────────────────────────
export const PriceSpark: React.FC<{ data: number[]; up: boolean }> = ({ data, up }) => {
  if (data.length < 2) return <div className="h-8 w-24" />;
  const w = 96;
  const h = 30;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const x = (i: number) => (i / (data.length - 1)) * w;
  const y = (v: number) => h - 3 - ((v - min) / (max - min || 1)) * (h - 6);
  const color = up ? "#2fd08c" : "#ff5c5c";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline points={data.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
};

// ─── Toast ────────────────────────────────────────────────────────────────────
export const Toast: React.FC<{ msg: string; show: boolean }> = ({ msg, show }) =>
  show ? (
    <div className="toast-in pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2">
      <div className="flex items-center gap-2 rounded-lg border border-[#e6b450]/40 bg-[#161d28]/95 px-4 py-2.5 text-sm font-semibold text-[#f6d489] shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
        <IconCheck size={15} /> {msg}
      </div>
    </div>
  ) : null;
