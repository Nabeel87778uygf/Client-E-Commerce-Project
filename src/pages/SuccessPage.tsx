import { useState, useEffect } from "react";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import type { Page, Order } from "@/types";
import { WHATSAPP_NUMBER, STORE_NAME } from "@/data";

interface SuccessPageProps {
  go: (p: Page) => void;
}

export default function SuccessPage({ go }: SuccessPageProps) {
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("varya_last_order");
      if (raw) setOrder(JSON.parse(raw));
    } catch {
      // fallback
    }
  }, []);

  const orderId = order?.id || "ORD-10245";
  const total = order?.total || 3749;

  const waOrderText = `Assalam-o-Alaikum ${STORE_NAME},\n\nI have just placed an order!\nOrder ID: #${orderId}\nTotal: Rs. ${total.toLocaleString()}\nName: ${order?.customerName || "Customer"}\nCity: ${order?.city || ""}\n\nPlease confirm my order.`;
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waOrderText)}`;

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-12 text-center">
      <div className="flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 shadow-md">
        <Icon name="check" size={36} />
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-widest text-emerald-700">
        Order Confirmed
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-stone-950">
        Thank you for your order!
      </h1>
      <p className="mt-3 text-stone-600">
        Aapka order successfully register ho chuka hai. Hum jald aapke number par confirmation ke liye rabta karenge.
      </p>

      {/* Order Badge */}
      <div className="mt-5 flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-5 py-2 shadow-sm">
        <span className="text-xs uppercase font-semibold text-stone-400">Order ID:</span>
        <strong className="text-base font-bold text-stone-900">#{orderId}</strong>
      </div>

      {/* Order Highlights */}
      <div className="mt-6 w-full rounded-2xl border border-stone-200 bg-white p-5 text-left text-sm text-stone-700 shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <span className="text-stone-500">Customer Name:</span>
          <strong className="text-stone-900">{order?.customerName || "Customer"}</strong>
        </div>
        <div className="flex items-center justify-between border-b border-stone-100 py-3">
          <span className="text-stone-500">Delivery To:</span>
          <span className="font-semibold text-stone-900">{order?.city ? `${order.city}` : "Pakistan"}</span>
        </div>
        <div className="flex items-center justify-between border-b border-stone-100 py-3">
          <span className="text-stone-500">Total Payable:</span>
          <strong className="text-emerald-800 text-base">Rs. {total.toLocaleString()}</strong>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
          <Icon name="truck" size={15} className="text-emerald-700" />
          <span>Expected delivery: 3–5 working days</span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="green" onClick={() => go("track")}>
          <Icon name="truck" size={17} />
          Track Order Live
        </Button>
        <a href={waUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="outline">
            <Icon name="whatsapp" size={17} />
            Confirm on WhatsApp
          </Button>
        </a>
        <Button variant="light" onClick={() => go("home")}>
          Back to Home
        </Button>
      </div>
    </main>
  );
}
