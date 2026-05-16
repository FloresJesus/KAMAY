import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Hop as Home, ReceiptText, ChartBar as BarChart3, History, LayoutGrid, Power, ChevronLeft, Package } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useProducts, getStockStatus } from "@/components/tinka/product-store";

/** Inline SVG gradient defs used by .icon-gradient stroke */
function GradientDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="fieIconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B3A6B" />
          <stop offset="100%" stopColor="#E91E8C" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function DottedStripe() {
  return <div className="fie-dots h-4 w-full opacity-90" />;
}

export function AppShell() {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen w-full bg-[#E9EAF0] flex justify-center">
      <GradientDefs />
      <div className="relative w-full max-w-[440px] min-h-screen bg-background shadow-[var(--shadow-elevated)] flex flex-col">
        <DottedStripe />
        <main className="flex-1 pb-28 overflow-x-hidden">
          <Outlet />
        </main>
        <BottomNav pathname={pathname} />
      </div>
    </div>
  );
}

type NavItem = {
  to: "/" | "/nueva-venta" | "/stock" | "/reportes" | "/historial" | "/mas";
  icon: LucideIcon;
  label: string;
  badge?: boolean;
};

function BottomNav({ pathname }: { pathname: string }) {
  const { products } = useProducts();
  const hasStockAlert = products.some((p) => {
    const s = getStockStatus(p);
    return s === "low" || s === "critical";
  });

  const items: NavItem[] = [
    { to: "/", icon: Home, label: "INICIO" },
    { to: "/nueva-venta", icon: ReceiptText, label: "VENTAS" },
    { to: "/stock", icon: Package, label: "STOCK", badge: hasStockAlert },
    { to: "/reportes", icon: BarChart3, label: "REPORTES" },
    { to: "/historial", icon: History, label: "HISTORIAL" },
    { to: "/mas", icon: LayoutGrid, label: "MÁS" },
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-50 bg-card border-t border-border">
      <div className="flex items-center justify-between px-1 pt-2 pb-3">
        {items.map((it) => {
          const active = pathname === it.to;
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              className="flex flex-col items-center gap-1 px-1 py-1 flex-1 relative"
            >
              <div className="relative">
                <Icon
                  className={`h-5 w-5 ${active ? "icon-gradient" : ""}`}
                  strokeWidth={active ? 2.5 : 2}
                  color={active ? undefined : "#1B3A6B"}
                />
                {it.badge && !active && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#E94560]" />
                )}
              </div>
              <span
                className={`text-[8px] font-extrabold tracking-wider ${active ? "text-gradient-fie" : "text-[#1B3A6B]"}`}
              >
                {it.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function PageHeader({
  title,
  showBack = false,
  onBack,
  right,
}: {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <header className="px-5 pt-4 pb-4 flex items-center justify-between gap-3">
      <div className="w-10 flex justify-start">
        {showBack ? (
          <button
            onClick={onBack}
            aria-label="Volver"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#1B3A6B] active:bg-secondary"
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2.75} />
          </button>
        ) : (
          <div className="h-10 w-10" />
        )}
      </div>
      <h1 className="flex-1 text-center text-[15px] font-extrabold tracking-[0.12em] uppercase text-[#1B3A6B]">
        {title}
      </h1>
      <div className="w-10 flex justify-end">
        {right ?? (
          <button
            aria-label="Salir"
            className="h-10 w-10 rounded-full flex items-center justify-center text-[#E91E8C]"
          >
            <Power className="h-5 w-5" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </header>
  );
}

/** Hydration-safe time renderer (avoids SSR locale/timezone mismatch). */
import { useEffect, useState } from "react";
export function ClientTime({ iso, mode = "time" }: { iso: string; mode?: "time" | "datetime" | "date" }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const d = new Date(iso);
    if (mode === "time") setText(d.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" }));
    else if (mode === "date") setText(d.toLocaleDateString("es-BO", { day: "2-digit", month: "short" }));
    else setText(d.toLocaleString("es-BO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }));
  }, [iso, mode]);
  return <span suppressHydrationWarning>{text || "\u00A0"}</span>;
}

/** Reusable label */
export function FieLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C] mb-2">
      {children}
    </label>
  );
}

/** Pill input wrapper */
export function FieInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={
        "w-full h-14 px-5 rounded-full bg-card border-2 border-[#1B3A6B]/70 text-[#1B3A6B] placeholder:text-[#1B3A6B]/40 font-semibold focus:outline-none focus:border-[#E91E8C] transition " +
        (props.className ?? "")
      }
    />
  );
}

/** Gradient primary button */
export function FieButton({
  children,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={
        "w-full h-14 rounded-full text-white font-extrabold uppercase tracking-wider shadow-[var(--shadow-glow)] disabled:opacity-50 disabled:shadow-none active:scale-[0.99] transition " +
        className
      }
      style={{ background: "var(--gradient-icon)", ...(rest.style ?? {}) }}
    >
      {children}
    </button>
  );
}
