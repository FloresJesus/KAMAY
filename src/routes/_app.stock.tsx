import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useProducts, getStockStatus, type Product, type ProductUnit } from "@/components/tinka/product-store";
import { formatBs } from "@/components/tinka/mock-data";
import { PageHeader, FieLabel, FieInput, FieButton, ClientTime } from "@/components/tinka/AppShell";
import { Package, Plus, TriangleAlert as AlertTriangle, CircleCheck as CheckCircle2, Circle as XCircle, ArrowLeft, CircleArrowUp as ArrowUpCircle, History, ChevronRight, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/_app/stock")({
  component: StockTab,
  head: () => ({ meta: [{ title: "Stock · Kamay" }] }),
});

type View = "catalog" | "add-edit" | "replenish" | "history";

function StockTab() {
  const navigate = useNavigate();
  const { products, movements, addProduct, updateProduct, replenishStock, getMovementsForProduct, getLowProducts } = useProducts();
  const [view, setView] = useState<View>("catalog");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [replenishTarget, setReplenishTarget] = useState<Product | null>(null);
  const [historyTarget, setHistoryTarget] = useState<Product | null>(null);
  const [replenishQty, setReplenishQty] = useState("");

  const alertProducts = getLowProducts();

  if (view === "add-edit") {
    return (
      <AddEditProduct
        product={editingProduct}
        onSave={(data) => {
          if (editingProduct) {
            updateProduct(editingProduct.id, data);
          } else {
            addProduct(data);
          }
          setView("catalog");
          setEditingProduct(null);
        }}
        onBack={() => { setView("catalog"); setEditingProduct(null); }}
      />
    );
  }

  if (view === "replenish" && replenishTarget) {
    return (
      <div>
        <PageHeader title="Reponer Stock" showBack onBack={() => { setView("catalog"); setReplenishTarget(null); setReplenishQty(""); }} />
        <section className="px-5 space-y-5 pb-6">
          <div className="bg-card rounded-2xl border border-border p-4 shadow-[var(--shadow-soft)]">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">Producto</p>
            <p className="text-base font-extrabold text-[#1B3A6B] mt-1">{replenishTarget.name}</p>
            <p className="text-[11px] text-[#7A8197] font-semibold mt-0.5">Stock actual: {replenishTarget.stockCurrent} {replenishTarget.unit}</p>
          </div>
          <div>
            <FieLabel>Cantidad a reponer ({replenishTarget.unit})</FieLabel>
            <FieInput
              inputMode="numeric"
              value={replenishQty}
              onChange={(e) => setReplenishQty(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="0"
            />
          </div>
          <FieButton
            disabled={!replenishQty || parseInt(replenishQty) <= 0}
            onClick={() => {
              replenishStock(replenishTarget.id, parseInt(replenishQty));
              setView("catalog");
              setReplenishTarget(null);
              setReplenishQty("");
            }}
          >
            Confirmar Reposición
          </FieButton>
        </section>
      </div>
    );
  }

  if (view === "history" && historyTarget) {
    const productMovements = getMovementsForProduct(historyTarget.id);
    return (
      <div>
        <PageHeader
          title="Historial de Stock"
          showBack
          onBack={() => { setView("catalog"); setHistoryTarget(null); }}
        />
        <section className="px-5">
          <div className="bg-card rounded-2xl border border-border p-3 mb-4 shadow-[var(--shadow-soft)]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E91E8C]">{historyTarget.name}</p>
            <p className="text-[13px] font-extrabold text-[#1B3A6B]">Stock actual: {historyTarget.stockCurrent} {historyTarget.unit}</p>
          </div>
          {productMovements.length === 0 ? (
            <p className="text-center text-[#7A8197] text-sm font-semibold py-8">Sin movimientos registrados</p>
          ) : (
            <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
              {productMovements.map((m) => (
                <div key={m.id} className="flex items-stretch border-b border-border last:border-b-0">
                  <div className={`w-1.5 ${m.quantityChange > 0 ? "bg-[#1FB66B]" : "bg-[#E91E8C]"}`} />
                  <div className="flex-1 flex items-center justify-between p-3.5 gap-3">
                    <div>
                      <p className="text-[12px] font-extrabold text-[#1B3A6B] capitalize">{m.reason}</p>
                      {m.referenceSaleId && (
                        <p className="text-[10px] text-[#7A8197] font-semibold">Ref: {m.referenceSaleId.slice(0, 8)}</p>
                      )}
                      <p className="text-[10px] text-[#7A8197] font-semibold mt-0.5">
                        <ClientTime iso={m.createdAt} mode="datetime" />
                      </p>
                    </div>
                    <p className={`text-base font-extrabold tabular-nums ${m.quantityChange > 0 ? "text-[#1FB66B]" : "text-[#E94560]"}`}>
                      {m.quantityChange > 0 ? "+" : ""}{m.quantityChange} {historyTarget.unit}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Mis Productos"
        right={
          <button
            onClick={() => { setEditingProduct(null); setView("add-edit"); }}
            className="h-10 w-10 rounded-full flex items-center justify-center text-white shadow-[var(--shadow-glow)]"
            style={{ background: "var(--gradient-icon)" }}
            aria-label="Agregar producto"
          >
            <Plus className="h-5 w-5" strokeWidth={2.75} />
          </button>
        }
      />

      {/* Critical/low alert banner */}
      {alertProducts.length > 0 && (
        <section className="px-5 mb-3">
          <div className="rounded-2xl p-3.5 flex items-center gap-3 border border-[#E94560]/30 bg-[#FFF0F3]">
            <AlertTriangle className="h-5 w-5 text-[#E94560] shrink-0" strokeWidth={2.5} />
            <div className="flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E94560]">
                {alertProducts.filter((p) => getStockStatus(p) === "critical").length > 0
                  ? `${alertProducts.filter((p) => getStockStatus(p) === "critical").length} producto(s) con stock crítico`
                  : `${alertProducts.length} producto(s) con stock bajo`}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Critical section */}
      {alertProducts.filter((p) => getStockStatus(p) === "critical").length > 0 && (
        <section className="px-5 mb-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E94560] mb-2">Stock Critico</p>
          <div className="space-y-2">
            {alertProducts
              .filter((p) => getStockStatus(p) === "critical")
              .map((p) => (
                <div key={p.id} className="bg-card rounded-2xl border-2 border-[#E94560]/40 overflow-hidden flex">
                  <div className="w-1.5 bg-[#E94560]" />
                  <div className="flex-1 flex items-center justify-between p-3 gap-2">
                    <div>
                      <p className="text-[12px] font-extrabold text-[#1B3A6B]">{p.name}</p>
                      <p className="text-[10px] text-[#E94560] font-bold uppercase">{p.stockCurrent} {p.unit} restantes</p>
                    </div>
                    <button
                      onClick={() => { setReplenishTarget(p); setView("replenish"); }}
                      className="px-4 h-9 rounded-full text-white text-[10px] font-extrabold uppercase tracking-wider shrink-0"
                      style={{ background: "var(--gradient-icon)" }}
                    >
                      Reponer
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Product catalog */}
      <section className="px-5 space-y-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">Catálogo</p>
        {products.length === 0 && (
          <div className="flex flex-col items-center py-12 gap-3">
            <Package className="h-12 w-12 text-[#7A8197]" />
            <p className="text-sm font-extrabold text-[#7A8197] uppercase tracking-wider">Sin productos aún</p>
            <button
              onClick={() => { setEditingProduct(null); setView("add-edit"); }}
              className="px-6 h-12 rounded-full text-white text-[11px] font-extrabold uppercase tracking-wider"
              style={{ background: "var(--gradient-icon)" }}
            >
              Agregar primer producto
            </button>
          </div>
        )}
        {products.map((p) => {
          const status = getStockStatus(p);
          const statusColor = status === "ok" ? "#1FB66B" : status === "low" ? "#F5A623" : "#E94560";
          const statusLabel = status === "ok" ? "OK" : status === "low" ? "BAJO" : "CRÍTICO";
          return (
            <div key={p.id} className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
              <div className="flex items-stretch">
                <div className="w-1.5" style={{ backgroundColor: "#E91E8C" }} />
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-extrabold text-[#1B3A6B] truncate">{p.name}</p>
                      <p className="text-[10px] text-[#7A8197] font-semibold uppercase tracking-wider mt-0.5">
                        {formatBs(p.price)} · {p.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: statusColor }}
                      />
                      <span className="text-[9px] font-extrabold uppercase tracking-wider" style={{ color: statusColor }}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-[#7A8197]">Stock actual</p>
                      <p
                        className="text-3xl font-extrabold tabular-nums"
                        style={{ color: statusColor }}
                      >
                        {p.stockCurrent}
                      </p>
                      <p className="text-[10px] text-[#7A8197] font-semibold">{p.unit}</p>
                    </div>
                    <div className="flex flex-col gap-1.5 items-end">
                      <button
                        onClick={() => { setReplenishTarget(p); setView("replenish"); }}
                        className="flex items-center gap-1 px-3 h-8 rounded-full text-[#1FB66B] border-2 border-[#1FB66B]/40 text-[9px] font-extrabold uppercase tracking-wider"
                      >
                        <ArrowUpCircle className="h-3.5 w-3.5" /> Reponer
                      </button>
                      <button
                        onClick={() => { setHistoryTarget(p); setView("history"); }}
                        className="flex items-center gap-1 px-3 h-8 rounded-full text-[#1B3A6B] border-2 border-[#1B3A6B]/40 text-[9px] font-extrabold uppercase tracking-wider"
                      >
                        <History className="h-3.5 w-3.5" /> Historial
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-border flex items-center justify-between">
                    <p className="text-[10px] text-[#7A8197] font-semibold">
                      Alerta: &lt;{p.lowStockThreshold} {p.unit}
                    </p>
                    <button
                      onClick={() => { setEditingProduct(p); setView("add-edit"); }}
                      className="text-[10px] font-extrabold uppercase tracking-wider text-[#E91E8C]"
                    >
                      Editar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>
      <div className="h-6" />
    </div>
  );
}

function AddEditProduct({
  product,
  onSave,
  onBack,
}: {
  product: Product | null;
  onSave: (data: Omit<Product, "id" | "createdAt">) => void;
  onBack: () => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [stockInitial, setStockInitial] = useState(String(product?.stockInitial ?? ""));
  const [stockCurrent, setStockCurrent] = useState(String(product?.stockCurrent ?? ""));
  const [unit, setUnit] = useState<ProductUnit>(product?.unit ?? "unidades");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [threshold, setThreshold] = useState(String(product?.lowStockThreshold ?? "5"));

  const UNITS: ProductUnit[] = ["unidades", "kg", "porciones", "docenas"];

  const valid = name.trim() && parseFloat(price) >= 0 && parseInt(threshold) >= 0;

  return (
    <div>
      <PageHeader
        title={product ? "Editar Producto" : "Nuevo Producto"}
        showBack
        onBack={onBack}
      />
      <section className="px-5 space-y-5 pb-6">
        <div>
          <FieLabel>Nombre del producto</FieLabel>
          <FieInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Almuerzo familiar"
          />
        </div>
        {!product && (
          <div>
            <FieLabel>Stock inicial</FieLabel>
            <FieInput
              inputMode="numeric"
              value={stockInitial}
              onChange={(e) => setStockInitial(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="0"
            />
          </div>
        )}
        {product && (
          <div>
            <FieLabel>Stock actual</FieLabel>
            <FieInput
              inputMode="numeric"
              value={stockCurrent}
              onChange={(e) => setStockCurrent(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="0"
            />
          </div>
        )}
        <div>
          <FieLabel>Unidad</FieLabel>
          <div className="grid grid-cols-4 gap-2">
            {UNITS.map((u) => (
              <button
                key={u}
                onClick={() => setUnit(u)}
                className={`h-12 rounded-full text-[10px] font-extrabold uppercase tracking-wider border-2 transition ${
                  unit === u ? "text-white border-transparent" : "border-[#1B3A6B]/60 text-[#1B3A6B] bg-card"
                }`}
                style={unit === u ? { background: "var(--gradient-icon)" } : undefined}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <div>
          <FieLabel>Precio de venta (Bs.)</FieLabel>
          <FieInput
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^\d.,]/g, ""))}
            placeholder="0.00"
          />
        </div>
        <div>
          <FieLabel>Alerta cuando queden (unidades)</FieLabel>
          <FieInput
            inputMode="numeric"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="5"
          />
        </div>
        <FieButton
          disabled={!valid}
          onClick={() => {
            const initial = parseInt(stockInitial) || 0;
            const current = product ? (parseInt(stockCurrent) || 0) : initial;
            onSave({
              name: name.trim(),
              stockInitial: initial,
              stockCurrent: current,
              unit,
              price: parseFloat(price.replace(",", ".")) || 0,
              lowStockThreshold: parseInt(threshold) || 5,
            });
          }}
        >
          Guardar Producto
        </FieButton>
      </section>
    </div>
  );
}
