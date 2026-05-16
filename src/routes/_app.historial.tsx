import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useSales } from "@/components/tinka/store";
import { formatBs } from "@/components/tinka/mock-data";
import { PageHeader, ClientTime } from "@/components/tinka/AppShell";

export const Route = createFileRoute("/_app/historial")({
  component: Historial,
  head: () => ({ meta: [{ title: "Historial · TinkaVentas" }] }),
});

function Historial() {
  const { sales } = useSales();
  const navigate = useNavigate();

  const grouped = useMemo(() => {
    const map = new Map<string, typeof sales>();
    sales.forEach((s) => {
      const key = new Date(s.date).toDateString();
      const arr = map.get(key) ?? [];
      arr.push(s);
      map.set(key, arr);
    });
    return [...map.entries()];
  }, [sales]);

  return (
    <div>
      <PageHeader title="Historial" showBack onBack={() => navigate({ to: "/" })} />

      <section className="px-5 space-y-4">
        {grouped.map(([day, items]) => {
          const total = items.reduce((a, s) => a + s.amount, 0);
          return (
            <div key={day}>
              <div className="flex items-center justify-between mb-2 px-1">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">
                  <ClientTime iso={items[0].date} mode="date" />
                </p>
                <p className="text-[11px] font-extrabold text-[#1B3A6B] tabular-nums">{formatBs(total)}</p>
              </div>
              <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
                {items.map((s) => (
                  <div key={s.id} className="flex items-stretch border-b border-border last:border-b-0">
                    <div className="w-1.5 bg-[#E91E8C]" />
                    <div className="flex-1 flex items-center gap-3 p-3.5">
                      <div className="h-2 w-2 rounded-full bg-[#1FB66B] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-extrabold text-[#1B3A6B] truncate">{s.product}</p>
                        <p className="text-[10px] text-[#7A8197] font-semibold uppercase tracking-wider mt-0.5">
                          {s.method} · {s.location} · <ClientTime iso={s.date} mode="time" />
                        </p>
                      </div>
                      <p className="text-sm font-extrabold text-[#1FB66B] tabular-nums">+{formatBs(s.amount)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
