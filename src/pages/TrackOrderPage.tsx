import { useState, useEffect } from "react";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import SectionTitle from "@/components/ui/SectionTitle";
import type { Page, Order, OrderStatus } from "@/types";
import { getOrders, getOrderById, syncOrdersFromBackend, API_BASE } from "@/lib/db";
import { WHATSAPP_NUMBER } from "@/data";

interface TrackOrderPageProps {
  go: (p: Page) => void;
}

const statusSteps: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const statusDescriptions: Record<OrderStatus, string> = {
  Pending: "Aapka order receive ho gaya hai. Team jald verify karegi.",
  Confirmed: "Order confirm ho chuka hai aur warehouse mein pack ho raha hai.",
  Processing: "Order packing aur quality check ke marhale mein hai.",
  Shipped: "Order courier ko hand over kar diya gaya hai aur raste mein hai.",
  "Out for Delivery": "Rider aapke area mein pohanch chuka hai, aaj delivery mutawaqqe hai.",
  Delivered: "Order kamyabi se deliver ho chuka hai. APNA BAZAAR se shopping ka shukriya!",
  Cancelled: "Yeh order cancel ho chuka hai. Mazeed maloomat ke liye WhatsApp karein.",
};

export default function TrackOrderPage({ go }: TrackOrderPageProps) {
  const [query, setQuery] = useState("");
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Auto-load last placed order or first sample order & sync from backend
  useEffect(() => {
    async function initTrack() {
      try {
        await syncOrdersFromBackend();
        const lastRaw = localStorage.getItem("varya_last_order");
        if (lastRaw) {
          const parsed = JSON.parse(lastRaw) as Order;
          const fresh = getOrderById(parsed.id);
          if (fresh) {
            setFoundOrder(fresh);
            setQuery(fresh.id);
            setSearched(true);
            return;
          }
        }
        // Fallback: load the newest order from DB
        const all = getOrders();
        if (all.length > 0) {
          setFoundOrder(all[0]);
          setQuery(all[0].id);
          setSearched(true);
        }
      } catch {
        // ignore
      }
    }
    initTrack();
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setSearched(true);

    let order = getOrderById(query);
    if (!order) {
      try {
        const res = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          order = await res.json();
        }
      } catch (err) {
        console.debug("Live tracking fetch failed:", err);
      }
    }

    setFoundOrder(order || null);
    setIsSearching(false);
  };

  const getStepIndex = (status: OrderStatus) => {
    if (status === "Cancelled") return -1;
    if (status === "Processing") return 1;
    const idx = statusSteps.indexOf(status);
    return idx >= 0 ? idx : 0;
  };

  const currentStepIdx = foundOrder ? getStepIndex(foundOrder.status) : 0;

  const waTrackUrl = foundOrder
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Assalam-o-Alaikum, mujhe apne order #${foundOrder.id} ki live update chahiye.`
      )}`
    : `https://wa.me/${WHATSAPP_NUMBER}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {/* ─── Breadcrumb ─── */}
      <button
        onClick={() => go("home")}
        className="mb-6 flex items-center gap-1 text-sm font-semibold text-stone-500 transition hover:text-stone-950"
      >
        <Icon name="chevronRight" size={14} className="rotate-180" />
        Back to Home
      </button>

      <SectionTitle
        eyebrow="Real-Time Tracking"
        title="Track Your Order"
        copy="Enter your Order ID (e.g. ORD-10245) or registered Mobile Number to see live dispatch & delivery status."
      />

      {/* ─── Search Bar ─── */}
      <form
        onSubmit={handleSearch}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. ORD-10245) or Mobile Number"
            className="min-h-14 w-full rounded-2xl border border-stone-300 bg-white px-5 text-base font-medium outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>
        <Button
          type="submit"
          className="min-h-14 px-8 text-base font-bold sm:w-auto"
        >
          <Icon name="search" size={18} />
          Track Now
        </Button>
      </form>

      {/* ─── Quick Suggestion Chips ─── */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone-500">
        <span>Try searching:</span>
        {["ORD-10245", "ORD-10244", "ORD-10243"].map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setQuery(id);
              const o = getOrderById(id);
              setFoundOrder(o || null);
              setSearched(true);
            }}
            className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-700 transition hover:bg-stone-200"
          >
            #{id}
          </button>
        ))}
      </div>

      {/* ─── Result Section ─── */}
      {searched && !foundOrder && (
        <div className="mt-12 rounded-3xl border border-stone-200 bg-stone-50 p-10 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-stone-200 text-stone-600">
            <Icon name="close" size={24} />
          </div>
          <h3 className="mt-4 font-display text-xl font-semibold text-stone-900">
            Order Not Found
          </h3>
          <p className="mt-2 text-sm text-stone-600 max-w-md mx-auto">
            Humein <b>"{query}"</b> ka koi order nahi mila. Baraye meherbani Order ID ya Mobile Number check karke dobara enter karein.
          </p>
          <a
            href={waTrackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block"
          >
            <Button variant="green">
              <Icon name="whatsapp" size={16} />
              Help chahiye? WhatsApp par rabta karein
            </Button>
          </a>
        </div>
      )}

      {foundOrder && (
        <div className="mt-10 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          {/* Card Top */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 bg-stone-50 p-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs uppercase font-bold tracking-wider text-stone-400">
                  Tracking
                </span>
                <span className="font-mono text-xl font-bold text-stone-900">
                  #{foundOrder.id}
                </span>
              </div>
              <p className="mt-1 text-xs text-stone-500">
                Placed on {new Date(foundOrder.createdAt).toLocaleDateString("en-PK", {
                  dateStyle: "medium",
                })}{" "}
                at {new Date(foundOrder.createdAt).toLocaleTimeString("en-PK", {
                  timeStyle: "short",
                })}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-bold tracking-wide ${
                  foundOrder.status === "Delivered"
                    ? "bg-emerald-100 text-emerald-800"
                    : foundOrder.status === "Shipped" || foundOrder.status === "Out for Delivery"
                      ? "bg-blue-100 text-blue-800"
                      : foundOrder.status === "Cancelled"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                }`}
              >
                ● {foundOrder.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Stepper / Timeline */}
          {foundOrder.status !== "Cancelled" ? (
            <div className="p-6 sm:p-8">
              <div className="relative">
                {/* Horizontal progress bar track */}
                <div className="hidden sm:block absolute top-5 left-8 right-8 h-1 bg-stone-200 -z-0">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-500"
                    style={{
                      width: `${(currentStepIdx / (statusSteps.length - 1)) * 100}%`,
                    }}
                  />
                </div>

                {/* Steps */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2 relative z-10">
                  {statusSteps.map((step, idx) => {
                    const isDone = idx <= currentStepIdx;
                    const isCurrent = idx === currentStepIdx;

                    return (
                      <div
                        key={step}
                        className="flex sm:flex-col items-center gap-4 sm:gap-2 text-left sm:text-center"
                      >
                        <div
                          className={`flex size-10 shrink-0 items-center justify-center rounded-full font-bold text-sm transition-all shadow-sm ${
                            isDone
                              ? "bg-emerald-700 text-white ring-4 ring-emerald-100"
                              : "bg-stone-200 text-stone-500"
                          } ${isCurrent ? "scale-110 ring-emerald-200" : ""}`}
                        >
                          {isDone ? <Icon name="check" size={16} /> : idx + 1}
                        </div>
                        <div>
                          <p
                            className={`text-xs font-bold ${
                              isDone ? "text-stone-900" : "text-stone-400"
                            }`}
                          >
                            {step}
                          </p>
                          {isCurrent && (
                            <span className="inline-block mt-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              Current Status
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status explanation */}
              <div className="mt-8 rounded-2xl bg-emerald-50/70 p-4 border border-emerald-100 flex items-start gap-3 text-sm text-emerald-950">
                <Icon name="truck" size={18} className="mt-0.5 text-emerald-700 shrink-0" />
                <div>
                  <strong className="block text-emerald-900 font-semibold">
                    {foundOrder.status}:
                  </strong>
                  <p className="text-emerald-800 text-xs sm:text-sm mt-0.5">
                    {statusDescriptions[foundOrder.status]}
                  </p>
                  {foundOrder.courierName && (
                    <p className="mt-2 text-xs font-semibold text-stone-700">
                      Courier Partner: <span className="text-emerald-900">{foundOrder.courierName}</span>
                      {foundOrder.trackingNumber && (
                        <span> · Tracking #: <b className="font-mono">{foundOrder.trackingNumber}</b></span>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-red-50/50">
              <p className="text-red-700 font-semibold">Yeh order cancel ho chuka hai.</p>
            </div>
          )}

          {/* Order Details & Summary Grid */}
          <div className="grid gap-6 border-t border-stone-100 p-6 sm:p-8 sm:grid-cols-2 bg-stone-50/40">
            {/* Customer & Address */}
            <div className="space-y-3 text-sm">
              <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-xs">
                Delivery Details
              </h4>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <p className="font-bold text-stone-900">{foundOrder.customerName}</p>
                <p className="text-stone-600 mt-1">{foundOrder.customerPhone}</p>
                <p className="text-stone-600 mt-1">{foundOrder.address}, {foundOrder.city}</p>
                {foundOrder.notes && (
                  <p className="mt-2 rounded-lg bg-stone-100 p-2 text-xs text-stone-500 italic">
                    Note: "{foundOrder.notes}"
                  </p>
                )}
              </div>
            </div>

            {/* Items & Payment */}
            <div className="space-y-3 text-sm">
              <h4 className="font-semibold text-stone-900 uppercase tracking-wider text-xs">
                Items & Total
              </h4>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="divide-y divide-stone-100">
                  {foundOrder.items.map((item, i) => (
                    <div key={i} className="flex justify-between py-2 text-xs first:pt-0 last:pb-0">
                      <div>
                        <strong className="text-stone-900">{item.name}</strong>
                        <p className="text-stone-500">
                          {item.size ? `Size: ${item.size} · ` : ""}Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-stone-900">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 border-t border-stone-100 pt-3 text-xs space-y-1">
                  <div className="flex justify-between text-stone-500">
                    <span>Delivery</span>
                    <span>Rs. {foundOrder.deliveryCharge}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm text-stone-900 pt-1">
                    <span>Total ({foundOrder.paymentMethod})</span>
                    <span className="text-emerald-800">Rs. {foundOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 p-6 bg-white">
            <span className="text-xs text-stone-500">
              Koi sawal hai? Hamari team WhatsApp par 24/7 dastiyab hai.
            </span>
            <a
              href={waTrackUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="green">
                <Icon name="whatsapp" size={16} />
                WhatsApp par status poochein
              </Button>
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
