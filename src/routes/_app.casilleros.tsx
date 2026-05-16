import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  useCasilleros,
  LOCATIONS,
  getSlotsForLocation,
  getSlotSize,
  type CasilleroLocation,
  type CasilleroSize,
  type CasilleroReservation,
} from "@/components/tinka/casillero-store";
import { useProducts } from "@/components/tinka/product-store";
import { PageHeader, FieLabel, FieButton, ClientTime } from "@/components/tinka/AppShell";
import { MapPin, Package, Check, ChevronRight, Clock, Share2, Archive, Lock, CalendarClock, TextSelect as BoxSelect } from "lucide-react";

export const Route = createFileRoute("/_app/casilleros")({
  component: CasillerosHub,
  head: () => ({ meta: [{ title: "Casilleros · Kamay" }] }),
});

type View = "hub" | "reserve-step1" | "reserve-step2" | "reserve-step3" | "reserve-step4" | "mis-reservas";

function CasillerosHub() {
  const navigate = useNavigate();
  const { reservations, activeReservations, addReservation, markRecogido } = useCasilleros();
  const { products, deductStock } = useProducts();

  const [view, setView] = useState<View>("hub");

  // Wizard state
  const [selectedLocation, setSelectedLocation] = useState<CasilleroLocation | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [pin, setPin] = useState("");
  const [expiry, setExpiry] = useState<24 | 48 | 72>(24);
  const [confirmedReservation, setConfirmedReservation] = useState<CasilleroReservation | null>(null);

  const slots = useMemo(
    () => (selectedLocation ? getSlotsForLocation(selectedLocation, reservations) : []),
    [selectedLocation, reservations],
  );

  const resetWizard = () => {
    setSelectedLocation(null);
    setSelectedSlot(null);
    setSelectedProductId("");
    setPin("");
    setExpiry(24);
    setConfirmedReservation(null);
  };

  if (view === "mis-reservas") {
    return <MisReservas reservations={reservations} onBack={() => setView("hub")} onMarkRecogido={(id) => {
      markRecogido(id);
    }} />;
  }

  if (view === "reserve-step4" && confirmedReservation) {
    const expiresDate = new Date(confirmedReservation.expiresAt);
    const whatsappMsg = encodeURIComponent(
      `Hola! Tu pedido está listo en el Casillero Tinka N°${confirmedReservation.casilleroNumber} en Espacio Creativo Tinka ${confirmedReservation.location}. Tu código de acceso es: ${confirmedReservation.accessPin}. Válido hasta ${expiresDate.toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric" })}. ¡Gracias por tu compra!`
    );
    return (
      <div>
        <PageHeader title="Confirmación" />
        <div className="flex flex-col items-center px-6 mt-6 pb-8">
          <div
            className="h-24 w-24 rounded-full flex items-center justify-center text-white shadow-[var(--shadow-glow)]"
            style={{ background: "var(--gradient-icon)" }}
          >
            <Check className="h-12 w-12" strokeWidth={3} />
          </div>
          <p className="text-[15px] font-extrabold uppercase tracking-[0.12em] text-[#1B3A6B] mt-5 text-center">
            Casillero Reservado con Éxito
          </p>
          <div className="w-full mt-6 bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] p-5 space-y-3">
            <ConfRow label="Ubicación" value={`Espacio Creativo Tinka ${confirmedReservation.location}`} />
            <ConfRow label="Casillero N°" value={String(confirmedReservation.casilleroNumber)} />
            <ConfRow label="Tamaño" value={confirmedReservation.size} />
            <ConfRow label="Código de acceso" value={"●●●●"} />
            <ConfRow label="Válido hasta" value={expiresDate.toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} />
          </div>
          <div className="w-full mt-6 space-y-3">
            <a
              href={`https://wa.me/?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-14 rounded-full text-white font-extrabold uppercase tracking-wider shadow-[var(--shadow-glow)] flex items-center justify-center gap-2"
              style={{ background: "var(--gradient-icon)" }}
            >
              <Share2 className="h-5 w-5" /> Compartir con Cliente
            </a>
            <button
              onClick={() => { resetWizard(); setView("mis-reservas"); }}
              className="w-full h-14 rounded-full border-2 border-[#1B3A6B] text-[#1B3A6B] font-extrabold uppercase tracking-wider"
            >
              Ver Mis Reservas
            </button>
            <button
              onClick={() => { resetWizard(); setView("hub"); }}
              className="w-full h-10 text-[#7A8197] font-bold uppercase text-[11px] tracking-wider"
            >
              Volver al inicio de Casilleros
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "reserve-step3") {
    const slotSize: CasilleroSize = selectedSlot ? getSlotSize(selectedSlot) : "MEDIANO";
    const validPin = /^\d{4}$/.test(pin);
    return (
      <div>
        <StepHeader step={3} total={4} title="Configurar Entrega" onBack={() => setView("reserve-step2")} />
        <section className="px-5 space-y-5 pb-6">
          <div>
            <FieLabel>Producto del catálogo</FieLabel>
            <div className="grid grid-cols-1 gap-2">
              {products.length === 0 && (
                <p className="text-[12px] text-[#7A8197] font-semibold">Sin productos en catálogo. Ve a Stock para agregar.</p>
              )}
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProductId(p.id)}
                  className={`flex items-center justify-between px-4 h-14 rounded-2xl border-2 transition ${
                    selectedProductId === p.id ? "border-[#E91E8C] bg-[#FCE4F2]" : "border-border bg-card"
                  }`}
                >
                  <div className="text-left">
                    <p className={`text-[13px] font-extrabold ${selectedProductId === p.id ? "text-[#E91E8C]" : "text-[#1B3A6B]"}`}>{p.name}</p>
                    <p className="text-[10px] text-[#7A8197] font-semibold">Stock: {p.stockCurrent} {p.unit}</p>
                  </div>
                  {selectedProductId === p.id && <Check className="h-4 w-4 text-[#E91E8C]" />}
                </button>
              ))}
            </div>
          </div>
          <div>
            <FieLabel>Código de acceso (4 dígitos)</FieLabel>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="0000"
              className="w-full h-14 px-5 rounded-full bg-card border-2 border-[#1B3A6B]/70 text-[#1B3A6B] placeholder:text-[#1B3A6B]/40 font-semibold focus:outline-none focus:border-[#E91E8C] transition text-center text-2xl font-extrabold tracking-[0.4em]"
            />
          </div>
          <div>
            <FieLabel>Tiempo de expiración</FieLabel>
            <div className="flex gap-3">
              {([24, 48, 72] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => setExpiry(h)}
                  className={`flex-1 h-12 rounded-full text-[12px] font-extrabold uppercase tracking-wider border-2 transition ${
                    expiry === h ? "text-white border-transparent" : "border-[#1B3A6B]/60 text-[#1B3A6B] bg-card"
                  }`}
                  style={expiry === h ? { background: "var(--gradient-icon)" } : undefined}
                >
                  {h}hs
                </button>
              ))}
            </div>
          </div>
          <FieButton
            disabled={!validPin || (!selectedProductId && products.length > 0)}
            onClick={() => {
              if (!selectedLocation || !selectedSlot) return;
              const expiresAt = new Date(Date.now() + expiry * 3600 * 1000).toISOString();
              const prod = products.find((p) => p.id === selectedProductId);
              const newR = addReservation({
                productId: selectedProductId,
                productName: prod?.name ?? "Producto",
                location: selectedLocation,
                casilleroNumber: selectedSlot,
                size: slotSize,
                accessPin: pin,
                expiresAt,
                status: "activo",
              });
              setConfirmedReservation(newR);
              setView("reserve-step4");
            }}
          >
            Confirmar Reserva
          </FieButton>
        </section>
      </div>
    );
  }

  if (view === "reserve-step2") {
    return (
      <div>
        <StepHeader step={2} total={4} title="Seleccionar Casillero" onBack={() => setView("reserve-step1")} />
        <section className="px-5 pb-6">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B3A6B] mb-3">
            {selectedLocation ? `Espacio Creativo Tinka ${selectedLocation}` : ""}
          </p>
          <div className="flex gap-3 mb-4 text-[10px] font-extrabold uppercase tracking-wider">
            {[
              { color: "#1FB66B", label: "Disponible" },
              { color: "#E94560", label: "Ocupado" },
              { color: "#F5A623", label: "Reservado" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1">
                <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: l.color }} />
                <span className="text-[#7A8197]">{l.label}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {slots.map((slot) => {
              const bg =
                slot.status === "disponible"
                  ? selectedSlot === slot.number ? "#1B3A6B" : "#E8F8EF"
                  : slot.status === "ocupado"
                  ? "#FFF0F3"
                  : "#FFF8EC";
              const border =
                slot.status === "disponible"
                  ? selectedSlot === slot.number ? "#1B3A6B" : "#1FB66B"
                  : slot.status === "ocupado"
                  ? "#E94560"
                  : "#F5A623";
              const textColor =
                slot.status === "disponible"
                  ? selectedSlot === slot.number ? "#fff" : "#1B3A6B"
                  : slot.status === "ocupado"
                  ? "#E94560"
                  : "#F5A623";
              const size = getSlotSize(slot.number);
              return (
                <button
                  key={slot.number}
                  disabled={slot.status !== "disponible"}
                  onClick={() => setSelectedSlot(slot.number)}
                  className="rounded-2xl border-2 p-3 flex flex-col items-center gap-1 transition disabled:cursor-not-allowed"
                  style={{ backgroundColor: bg, borderColor: border }}
                >
                  <span className="text-xl font-extrabold" style={{ color: textColor }}>
                    {String(slot.number).padStart(2, "0")}
                  </span>
                  <span className="text-[9px] font-extrabold uppercase tracking-wider" style={{ color: textColor }}>
                    {size}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-6">
            <FieButton
              disabled={!selectedSlot}
              onClick={() => setView("reserve-step3")}
            >
              Continuar
            </FieButton>
          </div>
        </section>
      </div>
    );
  }

  if (view === "reserve-step1") {
    return (
      <div>
        <StepHeader step={1} total={4} title="Seleccionar Ubicación" onBack={() => { resetWizard(); setView("hub"); }} />
        <section className="px-5 space-y-4 pb-6">
          {LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              onClick={() => { setSelectedLocation(loc.id); setView("reserve-step2"); }}
              className={`w-full bg-card rounded-2xl border-2 p-4 flex items-center gap-4 text-left transition active:scale-[0.98] ${
                selectedLocation === loc.id ? "border-[#E91E8C]" : "border-border"
              }`}
            >
              <div
                className="h-12 w-12 rounded-2xl flex items-center justify-center text-white shrink-0"
                style={{ background: "var(--gradient-icon)" }}
              >
                <MapPin className="h-6 w-6" strokeWidth={2.25} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-extrabold text-[#1B3A6B] uppercase tracking-wide">{loc.address}</p>
                <p className="text-[11px] text-[#7A8197] font-semibold mt-0.5">{loc.id}, Bolivia</p>
              </div>
              <ChevronRight className="h-5 w-5 text-[#1B3A6B] shrink-0" />
            </button>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Casilleros Tinka" showBack onBack={() => navigate({ to: "/mas" })} />

      {/* Tinka brand card */}
      <section className="px-5">
        <div className="rounded-2xl overflow-hidden border border-border shadow-[var(--shadow-soft)]">
          <div className="h-2" style={{ background: "var(--gradient-icon)" }} />
          <div className="bg-card p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">Casilleros Tinka</p>
            <p className="text-base font-extrabold text-[#1B3A6B] mt-0.5">Entrega rápida y segura</p>
            <p className="text-[11px] text-[#7A8197] font-semibold mt-1">
              Entrega tus productos de forma rápida y segura en los espacios Tinka.
            </p>
          </div>
        </div>
      </section>

      {/* Active reservations quick view */}
      {activeReservations.length > 0 && (
        <section className="px-5 mt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">Reservas activas</p>
            <button onClick={() => setView("mis-reservas")} className="text-[11px] font-extrabold uppercase tracking-wider text-[#E91E8C]">
              Ver todas
            </button>
          </div>
          <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
            {activeReservations.slice(0, 2).map((r) => (
              <div key={r.id} className="flex items-stretch border-b border-border last:border-b-0">
                <div className="w-1.5 bg-[#E91E8C]" />
                <div className="flex-1 flex items-center gap-3 p-3.5">
                  <div>
                    <p className="text-[12px] font-extrabold text-[#1B3A6B]">
                      Casillero N°{r.casilleroNumber} — {r.location}
                    </p>
                    <p className="text-[10px] text-[#7A8197] font-semibold mt-0.5">{r.productName}</p>
                  </div>
                  <div className="ml-auto shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-[#E8F8EF] text-[#1FB66B] text-[9px] font-extrabold uppercase tracking-wider">
                      ACTIVO
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Actions */}
      <section className="px-5 mt-5 space-y-3">
        <FieButton onClick={() => setView("reserve-step1")}>
          Reservar Nuevo Casillero
        </FieButton>
        <button
          onClick={() => setView("mis-reservas")}
          className="w-full h-14 rounded-full border-2 border-[#1B3A6B] text-[#1B3A6B] font-extrabold uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <Archive className="h-5 w-5" /> Mis Reservas
        </button>
      </section>
    </div>
  );
}

function StepHeader({
  step,
  total,
  title,
  onBack,
}: {
  step: number;
  total: number;
  title: string;
  onBack: () => void;
}) {
  return (
    <div>
      <PageHeader title={title} showBack onBack={onBack} />
      <div className="px-5 mb-4">
        <div className="flex gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <div
              key={i}
              className="flex-1 h-1.5 rounded-full transition-all"
              style={{
                background: i < step ? "var(--gradient-icon)" : "#E4E4EA",
              }}
            />
          ))}
        </div>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#7A8197] mt-2">
          Paso {step} de {total}
        </p>
      </div>
    </div>
  );
}

function MisReservas({
  reservations,
  onBack,
  onMarkRecogido,
}: {
  reservations: CasilleroReservation[];
  onBack: () => void;
  onMarkRecogido: (id: string) => void;
}) {
  const active = reservations.filter((r) => r.status === "activo");
  const past = reservations.filter((r) => r.status !== "activo");

  return (
    <div>
      <PageHeader title="Mis Reservas" showBack onBack={onBack} />
      <section className="px-5 space-y-4 pb-8">
        {reservations.length === 0 && (
          <div className="flex flex-col items-center py-12 gap-3">
            <BoxSelect className="h-12 w-12 text-[#7A8197]" />
            <p className="text-sm font-extrabold text-[#7A8197] uppercase tracking-wider">Sin reservas aún</p>
          </div>
        )}

        {active.length > 0 && (
          <>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1B3A6B]">Activas</p>
            {active.map((r) => (
              <ReservationCard key={r.id} reservation={r} onMarkRecogido={onMarkRecogido} />
            ))}
          </>
        )}

        {past.length > 0 && (
          <>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#7A8197] mt-2">Historial</p>
            {past.map((r) => (
              <ReservationCard key={r.id} reservation={r} onMarkRecogido={onMarkRecogido} />
            ))}
          </>
        )}
      </section>
    </div>
  );
}

function ReservationCard({
  reservation: r,
  onMarkRecogido,
}: {
  reservation: CasilleroReservation;
  onMarkRecogido: (id: string) => void;
}) {
  const statusColor =
    r.status === "activo" ? "#1FB66B" : r.status === "recogido" ? "#1B3A6B" : "#7A8197";
  const statusBg =
    r.status === "activo" ? "#E8F8EF" : r.status === "recogido" ? "#EEF2FF" : "#F4F4F6";
  const statusLabel =
    r.status === "activo" ? "ACTIVO" : r.status === "recogido" ? "RECOGIDO" : "EXPIRADO";

  return (
    <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-soft)] overflow-hidden">
      <div className="flex items-stretch">
        <div className="w-1.5" style={{ backgroundColor: statusColor }} />
        <div className="flex-1 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-extrabold text-[#1B3A6B]">
                Casillero N°{r.casilleroNumber} — {r.size}
              </p>
              <p className="text-[11px] text-[#7A8197] font-semibold">Espacio Creativo Tinka {r.location}</p>
            </div>
            <span
              className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider shrink-0"
              style={{ backgroundColor: statusBg, color: statusColor }}
            >
              {statusLabel}
            </span>
          </div>
          <div className="mt-3 space-y-1">
            <p className="text-[11px] text-[#1B3A6B] font-semibold">
              <span className="font-extrabold text-[#E91E8C]">Producto:</span> {r.productName}
            </p>
            <p className="text-[11px] text-[#1B3A6B] font-semibold">
              <span className="font-extrabold text-[#E91E8C]">Válido hasta:</span>{" "}
              <ClientTime iso={r.expiresAt} mode="datetime" />
            </p>
          </div>
          {r.status === "activo" && (
            <button
              onClick={() => onMarkRecogido(r.id)}
              className="mt-3 w-full h-10 rounded-full text-white text-[10px] font-extrabold uppercase tracking-wider"
              style={{ background: "var(--gradient-icon)" }}
            >
              Marcar como Recogido
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E91E8C]">{label}</span>
      <span className="font-extrabold text-[#1B3A6B] text-sm">{value}</span>
    </div>
  );
}
