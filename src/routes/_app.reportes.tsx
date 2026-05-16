import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSales } from "@/components/tinka/store";
import { formatBs } from "@/components/tinka/mock-data";
import { PageHeader } from "@/components/tinka/AppShell";
import { TrendingUp, Download } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from "recharts";

export const Route = createFileRoute("/_app/reportes")({
  component: Reports,
  head: () => ({ meta: [{ title: "Reportes · TinkaVentas" }] }),
});

const FILTERS = ["HOY", "SEMANA", "MES", "PERSONAL."] as const;
type Filter = typeof FILTERS[number];

function inRange(date: Date, f: Filter) {
  const n = new Date();
  if (f === "HOY") return date.toDateString() === n.toDateString();
  if (f === "SEMANA") {
    const start = new Date(n);
    start.setDate(n.getDate() - ((n.getDay() + 6) % 7));
    start.setHours(0, 0, 0, 0);
    return date >= start;
  }
  if (f === "MES") return date.getMonth() === n.getMonth() && date.getFullYear() === n.getFullYear();
  return true;
}

function Reports() {
  const { sales } = useSales();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>("SEMANA");

  const filtered = useMemo(() => sales.filter((s) => inRange(new Date(s.date), filter)), [sales, filter]);
  const total = filtered.reduce((a, s) => a + s.amount, 0);

  const trend = useMemo(() => {
    const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    return days.map((d, i) => {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      const v = sales
        .filter((s) => new Date(s.date).toDateString() === day.toDateString())
        .reduce((a, s) => a + s.amount, 0);
      return { day: d, ventas: v };
    });
  }, [sales]);

  const byMethod = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((s) => map.set(s.method, (map.get(s.method) ?? 0) + s.amount));
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const byLocation = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((s) => map.set(s.location, (map.get(s.location) ?? 0) + s.amount));
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const COLORS = ["#1B3A6B", "#E91E8C", "#6B3FA0", "#4A7BC8", "#F5A623"];

  const exportCSV = () => {
    const header = "id,producto,categoria,monto,metodo,ubicacion,fecha\n";
    const body = filtered.map((s) =>
      [s.id, s.product, s.category, s.amount, s.method, s.location, s.date].join(",")
    ).join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `tinkaventas-${filter.toLowerCase()}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader title="Reportes" showBack onBack={() => navigate({ to: "/" })} />

      {/* Filters */}
      <div className="px-5">
        <div className="flex gap-1.5 p-1 bg-card border border-border rounded-full">
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 h-10 rounded-full text-[10px] font-extrabold uppercase tracking-[0.12em] transition ${
                  active ? "text-white" : "text-[#1B3A6B]"
                }`}
                style={active ? { background: "var(--gradient-icon)" } : undefined}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary */}
      <section className="px-5 mt-4">
        <div className="rounded-2xl p-5 text-white shadow-[var(--shadow-elevated)]" style={{ background: "var(--gradient-primary)" }}>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] opacity-85">Total recaudado</p>
          <p className="text-4xl font-extrabold tabular-nums mt-1">{formatBs(total)}</p>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold opacity-90">
            <TrendingUp className="h-3.5 w-3.5" /> {filtered.length} ventas registradas
          </div>
        </div>
      </section>

      {/* Trend bar chart */}
      <section className="px-5 mt-4">
        <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">Ventas por día (semana)</p>
          <div className="h-44 mt-3 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E91E8C" />
                    <stop offset="100%" stopColor="#1B3A6B" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4EA" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#1B3A6B", fontWeight: 700 }} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: "#FFFFFF", border: "1px solid #E4E4EA", borderRadius: 12, fontSize: 12 }}
                  formatter={(v: number) => [formatBs(v), "Ventas"]}
                />
                <Bar dataKey="ventas" fill="url(#barGrad)" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Donut charts */}
      <section className="px-5 mt-4 grid grid-cols-1 gap-3">
        <DonutCard title="Por método de pago" data={byMethod} colors={COLORS} />
        <DonutCard title="Por ubicación" data={byLocation} colors={COLORS} />
      </section>

      <section className="px-5 mt-5">
        <button
          onClick={exportCSV}
          className="w-full h-14 rounded-full border-2 border-[#1B3A6B] text-[#1B3A6B] font-extrabold uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <Download className="h-5 w-5" /> Exportar CSV
        </button>
      </section>
    </div>
  );
}

function DonutCard({ title, data, colors }: { title: string; data: { name: string; value: number }[]; colors: string[] }) {
  if (data.length === 0) {
    return (
      <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">{title}</p>
        <p className="text-xs text-[#7A8197] font-semibold mt-3">Sin datos en este periodo.</p>
      </div>
    );
  }
  return (
    <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">{title}</p>
      <div className="h-48 mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatBs(v)} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11, fontWeight: 700, color: "#1B3A6B" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
