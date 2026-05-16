import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useSales } from "@/components/tinka/store";
import { useProducts, getStockStatus } from "@/components/tinka/product-store";
import { useCasilleros } from "@/components/tinka/casillero-store";
import { formatBs } from "@/components/tinka/mock-data";
import { PageHeader, ClientTime, FieButton } from "@/components/tinka/AppShell";
import { ChevronRight, Lightbulb, Plus, TrendingUp, TriangleAlert as AlertTriangle, Package } from "lucide-react";

export const Route = createFileRoute("/_app/")({
  component: Dashboard,
  head: () => ({ meta: [{ title: "Inicio · Kamay" }] }),
});

function Dashboard() {
  const { sales } = useSales();
  const { products } = useProducts();
  const { activeReservations } = useCasilleros();
  const today = new Date().toDateString();

  const todaySales = useMemo(() => sales.filter((s) => new Date(s.date).toDateString() === today), [sales, today]);
  const abonos = todaySales.reduce((a, s) => a + s.amount, 0);
  const gastos = 0;

  const recent = sales.slice(0, 6);

  const bestDay = useMemo(() => {
    const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const totals = new Array(7).fill(0);
    sales.forEach((s) => { totals[new Date(s.date).getDay()] += s.amount; });
    let best = 0;
    for (let i = 1; i < 7; i++) if (totals[i] > totals[best]) best = i;
    return days[best];
  }, [sales]);

  const criticalProducts = products.filter((p) => getStockStatus(p) === "critical");
  const lowProducts = products.filter((p) => {
    const s = getStockStatus(p);
    return s === "low" || s === "critical";
  });

  return (
    <div>
      <PageHeader title="Mi Negocio" />

      {/* Critical stock banner */}
      {criticalProducts.length > 0 && (
        <section className="px-5 mb-3">
          <Link to="/stock">
            <div className="rounded-2xl p-3.5 flex items-center gap-3 border-2 border-[#E94560]/40 bg-[#FFF0F3]">
              <div className="h-9 w-9 rounded-full bg-[#E94560]/15 flex items-center justify-center shrink-0">
                <AlertTriangle className="h-5 w-5 text-[#E94560]" strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E94560]">
                  {criticalProducts.length} producto{criticalProducts.length > 1 ? "s" : ""} con stock critico
                </p>
                <p className="text-[10px] text-[#7A8197] font-semibold">{criticalProducts.map((p) => p.name).join(", ")}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#E94560] shrink-0" />
            </div>
          </Link>
        </section>
      )}

      {/* Active casillero reservation banner */}
      {activeReservations.length > 0 && (
        <section className="px-5 mb-3">
          <Link to="/casilleros">
            <div className="rounded-2xl p-3.5 flex items-center gap-3 border-2 border-[#F5A623]/40 bg-[#FFFBEC]">
              <div className="h-9 w-9 rounded-full bg-[#F5A623]/15 flex items-center justify-center shrink-0">
                <Package className="h-5 w-5 text-[#F5A623]" strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#F5A623]">
                  {activeReservations.length} entrega{activeReservations.length > 1 ? "s" : ""} pendiente{activeReservations.length > 1 ? "s" : ""}
                </p>
                <p className="text-[10px] text-[#7A8197] font-semibold">
                  Casillero Tinka {activeReservations[0].location} — Ver detalle
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#F5A623] shrink-0" />
            </div>
          </Link>
        </section>
      )}

      {/* Business / balance card */}
      <section className="px-5">
        <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden flex">
          <div className="w-2 bg-[#E91E8C]" />
          <div className="flex-1 p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">Mi Negocio</p>
            <p className="text-base font-extrabold text-[#1B3A6B] mt-0.5">Emprendimiento Tinka</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A8197] mt-3">Ventas de hoy</p>
            <p className="text-3xl font-extrabold text-[#1B3A6B] tabular-nums">{formatBs(abonos)}</p>
          </div>
        </div>
      </section>

      {/* Abonos / Gastos */}
      <section className="px-5 mt-3 grid grid-cols-2 gap-3">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#7A8197]">Abonos</p>
          <p className="text-lg font-extrabold text-[#1FB66B] mt-1 tabular-nums">+{formatBs(abonos)}</p>
        </div>
        <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#7A8197]">Gastos</p>
          <p className="text-lg font-extrabold text-[#E94560] mt-1 tabular-nums">-{formatBs(gastos)}</p>
        </div>
      </section>

      {/* CTA reportes */}
      <section className="px-5 mt-4">
        <Link to="/reportes">
          <FieButton className="flex items-center justify-center gap-2">
            Ver Reportes Completos <ChevronRight className="h-5 w-5" />
          </FieButton>
        </Link>
      </section>

      {/* Quick add */}
      <section className="px-5 mt-4">
        <Link to="/nueva-venta" className="flex items-center justify-between bg-card border-2 border-dashed border-[#E91E8C]/40 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full flex items-center justify-center text-white" style={{ background: "var(--gradient-icon)" }}>
              <Plus className="h-5 w-5" strokeWidth={3} />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#1B3A6B] uppercase tracking-wide">Registrar venta</p>
              <p className="text-[11px] text-[#7A8197] font-semibold">En segundos, sin papeles</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#1B3A6B]" />
        </Link>
      </section>

      {/* Stock quick overview */}
      {lowProducts.length > 0 && (
        <section className="px-5 mt-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">Alertas de Stock</h2>
            <Link to="/stock" className="text-[11px] font-extrabold uppercase tracking-wider text-[#E91E8C]">Ver Stock</Link>
          </div>
          <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
            {lowProducts.slice(0, 3).map((p) => {
              const status = getStockStatus(p);
              const dotColor = status === "critical" ? "#E94560" : "#F5A623";
              return (
                <div key={p.id} className="flex items-stretch border-b border-border last:border-b-0">
                  <div className="w-1.5" style={{ backgroundColor: dotColor }} />
                  <div className="flex-1 flex items-center justify-between p-3.5 gap-3">
                    <div>
                      <p className="text-[13px] font-extrabold text-[#1B3A6B]">{p.name}</p>
                      <p className="text-[10px] text-[#7A8197] font-semibold uppercase tracking-wider">{p.unit}</p>
                    </div>
                    <p className="text-sm font-extrabold tabular-nums" style={{ color: dotColor }}>
                      {p.stockCurrent} restantes
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Insight card */}
      <section className="px-5 mt-4">
        <div className="rounded-2xl p-4 text-white flex items-start gap-3" style={{ background: "var(--gradient-primary)" }}>
          <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] opacity-80">Insight de la semana</p>
            <p className="text-sm font-extrabold mt-0.5">Tu mejor día fue el {bestDay}</p>
            <p className="text-[11px] opacity-90 mt-1 font-semibold">Asegura stock y prepara ofertas ese día.</p>
          </div>
        </div>
      </section>

      {/* Recent movements */}
      <section className="px-5 mt-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">Últimos movimientos</h2>
          <Link to="/historial" className="text-[11px] font-extrabold uppercase tracking-wider text-[#E91E8C]">Ver todo</Link>
        </div>
        <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
          {recent.map((s) => (
            <div key={s.id} className="flex items-stretch border-b border-border last:border-b-0">
              <div className="w-1.5 bg-[#E91E8C]" />
              <div className="flex-1 flex items-center gap-3 p-3.5">
                <div className="h-2 w-2 rounded-full bg-[#1FB66B] mt-1 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-extrabold text-[#1B3A6B] truncate">{s.product}</p>
                  <p className="text-[10px] text-[#7A8197] font-semibold uppercase tracking-wider mt-0.5">
                    {s.method} · {s.location} · <ClientTime iso={s.date} mode="datetime" />
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-[#1FB66B] tabular-nums">+{formatBs(s.amount)}</p>
                  <p className="text-[10px] text-[#7A8197] font-bold uppercase">{s.category}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 mt-4 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7A8197]">
        <TrendingUp className="h-3 w-3 text-[#1FB66B]" /> Comunidad Tinka · Banco FIE
      </section>
    </div>
  );
}
