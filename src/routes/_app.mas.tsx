import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/tinka/AppShell";
import { User, FileSpreadsheet, Package, Circle as HelpCircle, BellRing, ShieldCheck, Settings, LogOut, Lock } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const Route = createFileRoute("/_app/mas")({
  component: Mas,
  head: () => ({ meta: [{ title: "Más · Kamay" }] }),
});

const items: { icon: LucideIcon; label: string }[] = [
  { icon: User, label: "Mi Negocio" },
  { icon: FileSpreadsheet, label: "Exportar" },
  { icon: Package, label: "Productos" },
  { icon: HelpCircle, label: "Ayuda" },
  { icon: BellRing, label: "Avisos" },
  { icon: ShieldCheck, label: "Seguridad" },
  { icon: Settings, label: "Ajustes" },
  { icon: LogOut, label: "Salir" },
];

function Mas() {
  const navigate = useNavigate();
  return (
    <div>
      <PageHeader title="Más Opciones" showBack onBack={() => navigate({ to: "/" })} />

      {/* Casilleros Tinka featured section */}
      <section className="px-5 mb-5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C] mb-3">Tinka · Banco FIE</p>
        <Link to="/casilleros">
          <div className="rounded-2xl overflow-hidden border border-border shadow-[var(--shadow-soft)] active:scale-[0.98] transition">
            <div className="h-1.5" style={{ background: "var(--gradient-icon)" }} />
            <div className="bg-card p-4 flex items-center gap-4">
              <div
                className="h-12 w-12 rounded-2xl flex items-center justify-center text-white shrink-0"
                style={{ background: "var(--gradient-icon)" }}
              >
                <Lock className="h-6 w-6" strokeWidth={2.25} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-extrabold text-[#1B3A6B] uppercase tracking-wide">Casilleros Tinka</p>
                <p className="text-[11px] text-[#7A8197] font-semibold mt-0.5">
                  Entrega tus productos de forma rápida y segura
                </p>
              </div>
              <div className="h-8 px-3 rounded-full flex items-center text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0"
                style={{ background: "var(--gradient-icon)" }}>
                Acceder
              </div>
            </div>
          </div>
        </Link>
      </section>

      <section className="px-5 mt-2">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B] mb-3">Opciones</p>
        <div className="grid grid-cols-3 gap-3">
          {items.map(({ icon: Icon, label }) => (
            <button
              key={label}
              className="flex flex-col items-center justify-center gap-2 py-5 rounded-2xl bg-card border border-border shadow-[var(--shadow-soft)] active:scale-[0.98] transition"
            >
              <Icon className="h-8 w-8 icon-gradient" strokeWidth={2} />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#1B3A6B] text-center px-1 leading-tight">
                {label}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="px-5 mt-6">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">Versión</p>
          <p className="text-sm font-extrabold text-[#1B3A6B] mt-1">Kamay v1.0</p>
          <p className="text-[11px] text-[#7A8197] font-semibold mt-1">Tu negocio, en tus manos · Comunidad Tinka · Banco FIE</p>
        </div>
      </section>
    </div>
  );
}
