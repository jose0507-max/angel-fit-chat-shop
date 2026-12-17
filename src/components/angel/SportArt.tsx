/**
 * Ilustraciones SVG de los productos: degradados, brillos y sombras para simular volumen.
 * Usan los colores de marca (variables CSS), así que se adaptan al modo claro y oscuro.
 */
import { useId, type CSSProperties, type ReactNode } from "react";

import type { ArtKind } from "@/lib/products";
import { cn } from "@/lib/utils";

interface SportArtProps {
  kind: ArtKind;
  className?: string;
  /** Giro de tono para variantes del mismo objeto. */
  hueShift?: number;
}

const VOLT = "var(--volt)";
const EMBER = "var(--ember)";
const HALO = "var(--halo)";
const DEEP = "oklch(0.3 0.09 268)";
const DEEPER = "oklch(0.2 0.07 268)";
const WHITE = "oklch(0.98 0.01 230)";
const CYAN = "oklch(0.82 0.14 205)";

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-volt`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={WHITE} />
        <stop offset="0.35" stopColor={VOLT} />
        <stop offset="1" stopColor={CYAN} />
      </linearGradient>
      <linearGradient id={`${id}-ember`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="oklch(0.88 0.16 80)" />
        <stop offset="1" stopColor={EMBER} />
      </linearGradient>
      <linearGradient id={`${id}-deep`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="oklch(0.45 0.1 268)" />
        <stop offset="1" stopColor={DEEPER} />
      </linearGradient>
      <linearGradient id={`${id}-ice`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={WHITE} />
        <stop offset="1" stopColor={CYAN} />
      </linearGradient>
      <radialGradient id={`${id}-shine`} cx="0.3" cy="0.25" r="0.7">
        <stop offset="0" stopColor={WHITE} stopOpacity="0.95" />
        <stop offset="1" stopColor={WHITE} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function art(kind: ArtKind, id: string): ReactNode {
  const volt = `url(#${id}-volt)`;
  const ember = `url(#${id}-ember)`;
  const deep = `url(#${id}-deep)`;
  const ice = `url(#${id}-ice)`;
  const shine = `url(#${id}-shine)`;

  switch (kind) {
    case "shoe":
      return (
        <>
          <path d="M10 84c0-4 2-7 6-8l88 2c6 0 9 4 9 9 0 4-3 7-8 7H18c-5 0-8-4-8-10z" fill={WHITE} />
          <path d="M12 88h100c-1 4-3 6-8 6H18c-3 0-5-2-6-6z" fill={ember} />
          <path
            d="M14 78c-2-14 0-30 6-40 3-4 8-4 11 0l6 9c6 9 16 15 28 18l24 6c10 2 18 6 21 13l-4 2H18z"
            fill={volt}
          />
          <path d="M20 40c3-5 9-5 12-1l6 9-14 14c-5-6-7-15-4-22z" fill={deep} />
          <path d="M46 60c14 8 34 13 56 15-12 2-30 1-46-3-9-2-14-7-10-12z" fill={deep} opacity="0.85" />
          <path d="M40 52l10-7M47 58l10-7M55 63l10-6" stroke={WHITE} strokeWidth="3" strokeLinecap="round" />
          <path d="M16 70c16 4 30 3 42-2" stroke={WHITE} strokeWidth="2" strokeLinecap="round" opacity="0.5" fill="none" />
          <ellipse cx="34" cy="52" rx="14" ry="9" fill={shine} opacity="0.6" />
        </>
      );
    case "shirt":
      return (
        <>
          <path
            d="M42 16l-26 12-10 22 16 9 6-10v54c0 3 2 5 5 5h54c3 0 5-2 5-5V49l6 10 16-9-10-22-26-12c-3 8-10 12-18 12s-15-4-18-12z"
            fill={volt}
          />
          <path d="M42 16c3 8 10 12 18 12s15-4 18-12l-6-2c-2 5-7 8-12 8s-10-3-12-8z" fill={deep} />
          <path d="M28 49v54c0 3 2 5 5 5h12V40z" fill={DEEP} opacity="0.18" />
          <path d="M44 62l14 14 20-26" stroke={deep} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M16 28l-10 22 16 9 6-10z" fill={ember} opacity="0.9" />
          <path d="M104 28l10 22-16 9-6-10z" fill={ember} opacity="0.9" />
          <ellipse cx="46" cy="40" rx="18" ry="12" fill={shine} opacity="0.55" />
        </>
      );
    case "shorts":
      return (
        <>
          <path d="M22 22h76l10 70c0 3-2 5-5 5H72c-3 0-5-2-6-5l-6-34-6 34c-1 3-3 5-6 5H17c-3 0-5-2-5-5z" fill={deep} />
          <path d="M22 22h76l2 12H20z" fill={volt} />
          <path d="M98 34l10 58c0 3-2 5-5 5H90z" fill={ember} />
          <path d="M22 34L12 92c0 3 2 5 5 5h13z" fill={ember} />
          <path d="M52 30c0 6 3 9 8 9s8-3 8-9" stroke={WHITE} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M60 39v19" stroke={WHITE} strokeWidth="1.5" opacity="0.4" />
          <ellipse cx="40" cy="56" rx="16" ry="18" fill={shine} opacity="0.22" />
        </>
      );
    case "cap":
      return (
        <>
          <path d="M18 72c0-28 18-48 44-48s42 18 42 44l-2 6H20z" fill={deep} />
          <path d="M62 24c-10 10-16 28-16 50h32c0-22-6-40-16-50z" fill={volt} />
          <path d="M100 66c10 3 16 8 16 14 0 4-6 6-16 6-24 0-52-4-82-12l2-6c24 4 52 4 80-2z" fill={ember} />
          <circle cx="62" cy="23" r="4.5" fill={WHITE} />
          <circle cx="32" cy="50" r="2" fill={WHITE} opacity="0.6" />
          <circle cx="90" cy="48" r="2" fill={WHITE} opacity="0.6" />
          <ellipse cx="44" cy="44" rx="16" ry="14" fill={shine} opacity="0.35" />
        </>
      );
    case "bottle":
      return (
        <>
          <rect x="48" y="8" width="24" height="12" rx="4" fill={deep} />
          <rect x="44" y="18" width="32" height="10" rx="3" fill={ember} />
          <path d="M42 28h36c6 6 8 12 8 20v52c0 7-5 12-12 12H46c-7 0-12-5-12-12V48c0-8 2-14 8-20z" fill={ice} />
          <path d="M34 62h52v26H34z" fill={volt} />
          <path d="M52 68l-6 9h8l-4 8 12-11h-8l5-6z" fill={deep} />
          <rect x="40" y="36" width="7" height="62" rx="3.5" fill={WHITE} opacity="0.65" />
          <path d="M70 30c6 6 8 12 8 18v52c0 5-2 9-6 11 8-1 14-6 14-13V48c0-8-2-14-8-20z" fill={DEEP} opacity="0.22" />
        </>
      );
    case "dumbbell":
      return (
        <>
          <rect x="34" y="53" width="52" height="14" rx="5" fill={ice} />
          <rect x="34" y="55" width="52" height="4" rx="2" fill={WHITE} opacity="0.7" />
          <rect x="18" y="30" width="20" height="60" rx="7" fill={volt} />
          <rect x="82" y="30" width="20" height="60" rx="7" fill={volt} />
          <rect x="6" y="40" width="14" height="40" rx="6" fill={deep} />
          <rect x="100" y="40" width="14" height="40" rx="6" fill={deep} />
          <rect x="22" y="34" width="5" height="52" rx="2.5" fill={WHITE} opacity="0.55" />
          <rect x="86" y="34" width="5" height="52" rx="2.5" fill={WHITE} opacity="0.55" />
          <path d="M30 30h8v60h-8z" fill={DEEP} opacity="0.2" />
          <path d="M94 30h8v60h-8z" fill={DEEP} opacity="0.2" />
        </>
      );
    case "ball":
      return (
        <>
          <circle cx="60" cy="60" r="48" fill={ice} />
          <path d="M60 38l20 14-8 24H48l-8-24z" fill={deep} />
          <path d="M60 38V14M80 52l24-8M72 76l14 22M48 76L34 98M40 52l-24-8" stroke={DEEP} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M44 15l16-1 16 1-6 12H50zM104 44l4 16-6 16-12-8 2-16zM16 44l-4 16 6 16 12-8-2-16zM46 106l-12-8 6-12h14zM74 106l12-8-6-12H66z" fill={volt} opacity="0.9" />
          <circle cx="60" cy="60" r="48" fill="none" stroke={DEEP} strokeWidth="2" opacity="0.35" />
          <ellipse cx="44" cy="40" rx="22" ry="16" fill={shine} opacity="0.75" />
        </>
      );
    case "medal":
      return (
        <>
          <path d="M34 6h20l12 40H46z" fill={volt} />
          <path d="M86 6H66L54 46h20z" fill={ember} />
          <circle cx="60" cy="76" r="36" fill={ember} />
          <circle cx="60" cy="76" r="27" fill="none" stroke={WHITE} strokeWidth="2.5" opacity="0.7" />
          <path d="M60 56l6 12 13 2-9.5 9 2.5 13-12-6.5L48 92l2.5-13-9.5-9 13-2z" fill={WHITE} />
          <ellipse cx="46" cy="62" rx="16" ry="12" fill={shine} opacity="0.6" />
        </>
      );
    case "watch":
      return (
        <>
          <path d="M44 4h32l4 30H40z" fill={deep} />
          <path d="M40 86h40l-4 30H44z" fill={deep} />
          <rect x="28" y="28" width="64" height="64" rx="20" fill={volt} />
          <rect x="35" y="35" width="50" height="50" rx="14" fill={DEEPER} />
          <path d="M40 62h9l5-12 8 22 6-14 3 4h9" stroke={EMBER} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="92" y="52" width="6" height="16" rx="3" fill={ember} />
          <circle cx="46" cy="44" r="2.5" fill={VOLT} />
          <ellipse cx="50" cy="46" rx="16" ry="10" fill={shine} opacity="0.3" />
        </>
      );
    case "bolt":
      return (
        <>
          <path d="M70 4L20 68h30l-8 48 58-70H68z" fill={ember} />
          <path d="M70 4L20 68h30l-8 48 58-70H68z" fill={volt} opacity="0.55" style={{ mixBlendMode: "screen" }} />
          <path d="M66 14L30 62h26l-5 30" stroke={WHITE} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.75" />
          <path d="M100 46L42 116l8-48" fill={DEEP} opacity="0.18" />
        </>
      );
  }
}

/** Ilustración decorativa: el nombre accesible lo aporta el elemento que la contiene. */
export function SportArt({ kind, className, hueShift = 0 }: SportArtProps) {
  const id = useId().replace(/:/g, "");
  const style: CSSProperties | undefined =
    hueShift !== 0 ? { filter: `hue-rotate(${hueShift}deg)` } : undefined;
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("h-full w-full overflow-visible", className)}
      {...(style ? { style } : {})}
      aria-hidden="true"
      focusable="false"
    >
      <Defs id={id} />
      {art(kind, id)}
    </svg>
  );
}

/** Marca de Angel Sport: halo + alas. */
export function AngelMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 44" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={VOLT} />
          <stop offset="1" stopColor={EMBER} />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="6" rx="10" ry="3.2" fill="none" stroke={`url(#${id}-m)`} strokeWidth="2.4" />
      <path d="M32 40L22 14h6.5L32 26l3.5-12H42z" fill={`url(#${id}-m)`} />
      <path d="M21 17C10 12 3 18 1 30c7 0 14-1 19-5 3 4 6 7 9 9z" fill={HALO} />
      <path d="M43 17c11-5 18 1 20 13-7 0-14-1-19-5-3 4-6 7-9 9z" fill={HALO} />
    </svg>
  );
}

/** Ala grande reutilizable (botón del chat y easter egg). */
export function Wing({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 80"
      className={className}
      {...(flip ? { style: { transform: "scaleX(-1)" } } : {})}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M98 62C70 70 40 66 22 52 8 41 2 24 2 6c14 6 26 8 38 8-6 4-10 8-12 13 10-2 20-2 30 0-6 3-10 7-12 12 10-1 19 0 28 3-5 3-8 6-10 10 12 1 22 4 34 10z"
        fill="currentColor"
      />
    </svg>
  );
}
