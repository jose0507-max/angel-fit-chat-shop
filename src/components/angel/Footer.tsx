import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-glass-border px-4 pb-28 pt-10 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <Logo />
        <p className="text-sm text-muted-foreground">Rinde como un campeón. Luce como un ángel.</p>
        <p className="text-sm text-muted-foreground">© 2026 Angel Sport</p>
      </div>
    </footer>
  );
}
