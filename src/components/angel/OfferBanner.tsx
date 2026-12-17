import { useEffect, useState } from "react";

function msToMidnight(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return end.getTime() - now.getTime();
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Banner de oferta con cuenta regresiva hasta la medianoche local. */
export function OfferBanner() {
  // Se calcula después de hidratar: el servidor no conoce la hora del visitante.
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(msToMidnight());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const totalSeconds = remaining === null ? null : Math.max(0, Math.floor(remaining / 1000));
  const parts =
    totalSeconds === null
      ? ["--", "--", "--"]
      : [pad(Math.floor(totalSeconds / 3600)), pad(Math.floor((totalSeconds % 3600) / 60)), pad(totalSeconds % 60)];

  return (
    <div className="bg-ember-gradient text-ember-foreground">
      <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-4 py-1.5 text-center text-xs font-bold sm:text-sm">
        <span>⚡ Ofertas relámpago: hasta 30 % menos</span>
        <span className="flex items-center gap-1.5">
          <span className="font-medium">Terminan en</span>
          <span role="timer" aria-label="Tiempo restante de las ofertas" className="flex items-center gap-1 tabular-nums">
            {parts.map((part, index) => (
              <span key={index} className="flex items-center gap-1">
                <span className="rounded-md bg-background/90 px-1.5 py-0.5 text-foreground">{part}</span>
                {index < 2 && <span aria-hidden="true">:</span>}
              </span>
            ))}
          </span>
        </span>
      </p>
    </div>
  );
}
