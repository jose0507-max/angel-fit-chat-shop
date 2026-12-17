import { cn } from "@/lib/utils";

import { AngelMark } from "./SportArt";

/** Wordmark "ANGEL SPORT" con halo y alas integrados. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <AngelMark className="h-8 w-11 drop-shadow-[0_0_10px_var(--volt)]" />
      <span className={cn("display text-2xl tracking-wide", compact && "sr-only sm:not-sr-only")}>
        Angel <span className="text-gradient pr-1">Sport</span>
      </span>
    </span>
  );
}
