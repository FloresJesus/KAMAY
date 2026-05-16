import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CATEGORIES, PAYMENT_METHODS, LOCATIONS, formatBs, type PaymentMethod, type Location } from "@/components/tinka/mock-data";
import { useSales } from "@/components/tinka/store";
import { useProducts, getStockStatus } from "@/components/tinka/product-store";
import { PageHeader, FieLabel, FieInput, FieButton, ClientTime } from "@/components/tinka/AppShell";
import { UtensilsCrossed, ShoppingBag, Wrench, Palette, Scissors, Package, Banknote, QrCode, Landmark, MoveHorizontal as MoreHorizontal, Store, Tent, Bike, MapPin, Check, Calendar, Zap, TriangleAlert as AlertTriangle } from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  UtensilsCrossed, ShoppingBag, Wrench, Palette, Scissors, Package,
  Banknote, QrCode, Landmark, MoreHorizontal,
  Store, Tent, Bike, MapPin,
};

export const Route = createFileRoute("/_app/nueva-venta")({
  component: NewSale,
  head: () => ({ meta: [{ title: "Registrar Venta · Kamay" }] }),
});

function NewSale() {
  const { sales, addSale } = useSales();
  const { products, deductStock } = useProducts();
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [product, setProduct] = useState("");
  const [linkedProductId, setLinkedProductId] = useState<string | null>(null);
  const [category, setCategory] = useState<string>(CATEGORIES[0].label);
  const [method, setMethod] = useState<PaymentMethod>("Efectivo");
  const [location, setLocation] = useState<Location>("Tienda");
  const [success, setSuccess] = useState<null | { product: string; amount: number; method: PaymentMethod }>(null);
  const [stockWarning, setStockWarning] = useState<{ available: number; productName: string } | null>(null);

  const topProducts = useMemo(() => {
    const count = new Map<string, number>();
    sales.forEach((s) => count.set(s.product, (count.get(s.product) ?? 0) + 1));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([p]) => p);
  }, [sales]);

  const nowIso = useMemo(() => new Date().toISOString(), []);

  const handleSelectCatalogProduct = (p: typeof products[0]) => {
    setProduct(p.name);
    setLinkedProductId(p.id);
    setAmount(String(p.price));
  };

  const doSubmit = () => {
    const value = parseFloat(amount.replace(",", "."));
    if (!value || !product) return;
    const saleId = crypto.randomUUID();
    addSale({ product, qty: 1, category, method, location, amount: value });
    if (linkedProductId) {
      deductStock(linkedProductId, 1, saleId);
    }
    setSuccess({ product, amount: value, method });
  };

  const submit = () => {
    if (linkedProductId) {
      const linked = products.find((p) => p.id === linkedProductId);
      if (linked && linked.stockCurrent <= 0) {
        setStockWarning({ available: linked.stockCurrent, productName: linked.name });
        return;
      }
    }
    doSubmit();
  };

  if (success) {
    return (
      <div>
        <PageHeader title="Venta Exitosa" />
        <div className="flex flex-col items-center px-6 mt-6">
          <div
            className="h-24 w-24 rounded-full flex items-center justify-center text-white shadow-[var(--shadow-glow)]"
            style={{ background: "var(--gradient-icon)" }}
          >
            <Check className="h-12 w-12" strokeWidth={3} />
          </div>
          <h2 className="text-base font-extrabold uppercase tracking-[0.12em] text-[#1B3A6B] mt-5 text-center">
            Venta registrada con éxito
          </h2>
          <div className="w-full mt-6 bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] p-5 space-y-3">
            <Row label="Producto" value={success.product} />
            <Row label="Monto" value={formatBs(success.amount)} highlight />
            <Row label="Método" value={success.method} />
          </div>
          <div className="w-full mt-6 space-y-3">
            <FieButton
              onClick={() => {
                setSuccess(null);
                setAmount("");
                setProduct("");
                setLinkedProductId(null);
              }}
            >
              Nueva Venta
            </FieButton>
            <button
              onClick={() => navigate({ to: "/" })}
              className="w-full h-14 rounded-full border-2 border-[#1B3A6B] text-[#1B3A6B] font-extrabold uppercase tracking-wider"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Registrar Venta" showBack onBack={() => navigate({ to: "/" })} />

      {/* Stock warning modal */}
      {stockWarning && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-4 pb-8">
          <div className="w-full max-w-[440px] bg-card rounded-3xl p-6 shadow-[var(--shadow-elevated)]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-[#FFF0F3] flex items-center justify-center shrink-0">
                <AlertTriangle className="h-6 w-6 text-[#E94560]" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#E94560]">Stock Insuficiente</p>
                <p className="text-[11px] text-[#7A8197] font-semibold mt-0.5">
                  Solo tienes {stockWarning.available} unidades disponibles de {stockWarning.productName}.
                </p>
              </div>
            </div>
            <p className="text-[12px] text-[#1B3A6B] font-semibold mb-5">¿Deseas continuar de todas formas?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setStockWarning(null)}
                className="flex-1 h-12 rounded-full border-2 border-[#1B3A6B] text-[#1B3A6B] text-[11px] font-extrabold uppercase tracking-wider"
              >
                Cancelar
              </button>
              <button
                onClick={() => { setStockWarning(null); doSubmit(); }}
                className="flex-1 h-12 rounded-full text-white text-[11px] font-extrabold uppercase tracking-wider"
                style={{ background: "var(--gradient-icon)" }}
              >
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="px-5 space-y-5 pb-6">
        {/* Catalog products quick-select */}
        {products.length > 0 && (
          <div>
            <FieLabel>
              <span className="inline-flex items-center gap-1"><Package className="h-3 w-3" /> Desde tu catálogo</span>
            </FieLabel>
            <div className="flex gap-2 flex-wrap">
              {products.map((p) => {
                const status = getStockStatus(p);
                const active = linkedProductId === p.id;
                const dotColor = status === "ok" ? "#1FB66B" : status === "low" ? "#F5A623" : "#E94560";
                return (
                  <button
                    key={p.id}
                    onClick={() => handleSelectCatalogProduct(p)}
                    className={`flex items-center gap-1.5 px-4 h-10 rounded-full text-[12px] font-extrabold uppercase tracking-wider border-2 transition ${
                      active ? "text-white border-transparent" : "border-[#1B3A6B]/70 text-[#1B3A6B] bg-card"
                    }`}
                    style={active ? { background: "var(--gradient-icon)" } : undefined}
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: active ? "#fff" : dotColor }} />
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick add from history */}
        {topProducts.length > 0 && (
          <div>
            <FieLabel>
              <span className="inline-flex items-center gap-1"><Zap className="h-3 w-3" /> Acceso rápido</span>
            </FieLabel>
            <div className="flex gap-2 flex-wrap">
              {topProducts.map((p) => (
                <button
                  key={p}
                  onClick={() => { setProduct(p); setLinkedProductId(null); }}
                  className={`px-4 h-10 rounded-full text-[12px] font-extrabold uppercase tracking-wider border-2 transition ${
                    product === p && !linkedProductId
                      ? "text-white border-transparent"
                      : "border-[#1B3A6B]/70 text-[#1B3A6B] bg-card"
                  }`}
                  style={product === p && !linkedProductId ? { background: "var(--gradient-icon)" } : undefined}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <FieLabel>Producto o Servicio</FieLabel>
          <FieInput
            value={product}
            onChange={(e) => { setProduct(e.target.value); setLinkedProductId(null); }}
            placeholder="Ej. Almuerzo familiar"
          />
        </div>

        <div>
          <FieLabel>Monto (Bs.)</FieLabel>
          <FieInput
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
            placeholder="0.00"
          />
        </div>

        <div>
          <FieLabel>Categoría</FieLabel>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((c) => {
              const Icon = ICONS[c.icon];
              const active = category === c.label;
              return (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.label)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition ${
                    active ? "border-[#E91E8C] bg-[#FCE4F2]" : "border-border bg-card"
                  }`}
                >
                  <Icon className={active ? "h-6 w-6 icon-gradient" : "h-6 w-6"} strokeWidth={2} />
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider ${active ? "text-[#E91E8C]" : "text-[#1B3A6B]"}`}>
                    {c.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieLabel>Método de pago</FieLabel>
          <div className="grid grid-cols-4 gap-2">
            {PAYMENT_METHODS.map((m) => {
              const Icon = ICONS[m.icon];
              const active = method === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={`flex flex-col items-center gap-1 py-3 rounded-2xl border-2 transition ${
                    active ? "text-white border-transparent" : "border-[#1B3A6B]/60 text-[#1B3A6B] bg-card"
                  }`}
                  style={active ? { background: "var(--gradient-icon)" } : undefined}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.25} />
                  <span className="text-[9px] font-extrabold uppercase tracking-wider">{m.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieLabel>Ubicación</FieLabel>
          <div className="grid grid-cols-4 gap-2">
            {LOCATIONS.map((l) => {
              const Icon = ICONS[l.icon];
              const active = location === l.id;
              return (
                <button
                  key={l.id}
                  onClick={() => setLocation(l.id)}
                  className={`flex flex-col items-center gap-1 py-3 rounded-2xl border-2 transition ${
                    active ? "text-white border-transparent" : "border-[#1B3A6B]/60 text-[#1B3A6B] bg-card"
                  }`}
                  style={active ? { background: "var(--gradient-icon)" } : undefined}
                >
                  <Icon className="h-5 w-5" strokeWidth={2.25} />
                  <span className="text-[9px] font-extrabold uppercase tracking-wider">{l.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <FieLabel>Fecha y hora</FieLabel>
          <div className="w-full h-14 px-5 rounded-full bg-card border-2 border-[#1B3A6B]/70 flex items-center justify-between text-[#1B3A6B] font-semibold">
            <span><ClientTime iso={nowIso} mode="datetime" /></span>
            <Calendar className="h-5 w-5 text-[#E91E8C]" />
          </div>
        </div>

        <FieButton onClick={submit} disabled={!product || !amount}>
          Registrar Venta
        </FieButton>
      </section>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">{label}</span>
      <span className={`font-extrabold ${highlight ? "text-[#1B3A6B] text-lg" : "text-[#1B3A6B] text-sm"}`}>{value}</span>
    </div>
  );
}
