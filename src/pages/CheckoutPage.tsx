import { useState } from "react";
import Icon from "@/components/icons/Icon";
import SectionTitle from "@/components/ui/SectionTitle";
import type { Page, Order, Product, CartItem, OrderItem } from "@/types";
import { images, DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD } from "@/data";
import { saveOrder } from "@/lib/db";

interface CheckoutPageProps {
  cart?: CartItem[];
  count?: number;
  go: (p: Page) => void;
  onOrderPlaced?: (order: Order) => void;
  product?: Product | null;
  clearCart?: () => void;
}

export default function CheckoutPage({
  cart = [],
  count = 1,
  go,
  onOrderPlaced,
  product,
  clearCart,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [province, setProvince] = useState("Punjab");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine checkout items: either full cart or single product fallback
  const checkoutItems: OrderItem[] =
    cart && cart.length > 0
      ? cart.map((item) => ({
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          size: item.size || "Standard",
          image: item.product.image,
        }))
      : [
          {
            name: product?.name || "Cloud Runner Sneakers",
            price: product?.price || 3499,
            quantity: count || 1,
            size: "Standard",
            image: product?.image || images.sneakers,
          },
        ];

  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryCharge =
    subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_CHARGE;
  const total = subtotal + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobile.trim() || !city.trim() || !address.trim()) return;

    setIsSubmitting(true);

    try {
      const order = await saveOrder({
        customerName: fullName.trim(),
        customerPhone: mobile.trim(),
        email: email.trim() || undefined,
        province,
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim() || undefined,
        items: checkoutItems,
        subtotal,
        deliveryCharge,
        total,
        paymentMethod: "Standard",
      });

      localStorage.setItem("varya_last_order", JSON.stringify(order));
      if (clearCart) clearCart();
      if (onOrderPlaced) onOrderPlaced(order);
      go("success");
    } catch (err) {
      console.error("Order save error:", err);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionTitle
        eyebrow="Secure checkout"
        title="Delivery details"
        copy="Just one quick step. Pay when your order arrives."
      />

      <form
        onSubmit={handleSubmit}
        className="grid gap-10 lg:grid-cols-[1fr_380px]"
      >
        {/* ─── Form Fields ─── */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">
            Full Name *
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Apna poora naam likhein"
              className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 px-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>

          <label className="text-sm font-semibold">
            Mobile Number *
            <input
              required
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="e.g. 0332 5321562"
              className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 px-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>

          <label className="text-sm font-semibold">
            Email (optional)
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="order.updates@example.com"
              className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 px-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>

          <label className="text-sm font-semibold">
            Province
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            >
              <option value="Punjab">Punjab</option>
              <option value="Sindh">Sindh</option>
              <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
              <option value="Balochistan">Balochistan</option>
              <option value="Islamabad Capital">Islamabad Capital</option>
              <option value="Azad Kashmir">Azad Kashmir</option>
              <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
            </select>
          </label>

          <label className="text-sm font-semibold">
            City *
            <input
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Lahore, Karachi, Rawalpindi"
              className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 px-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>

          <label className="text-sm font-semibold">
            Postal Code (optional)
            <input
              placeholder="e.g. 54000"
              className="mt-2 min-h-12 w-full rounded-xl border border-stone-300 px-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
            />
          </label>

          <label className="text-sm font-semibold sm:col-span-2">
            Complete Delivery Address *
            <textarea
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Plot #, Street name, Sector/Block, Area and Landmark"
              rows={3}
              className="mt-2 w-full rounded-xl border border-stone-300 p-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 resize-none"
            />
          </label>

          <label className="text-sm font-semibold sm:col-span-2">
            Order Notes (optional)
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery instructions (e.g. Call before arrival)"
              rows={2}
              className="mt-2 w-full rounded-xl border border-stone-300 p-4 font-normal outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 resize-none"
            />
          </label>

          {/* Payment method */}
          <div className="sm:col-span-2">
            <strong className="text-sm">Payment method</strong>
            <div className="mt-2 flex items-center gap-3 rounded-xl border-2 border-emerald-800 bg-emerald-50 p-4">
              <span className="size-4 rounded-full border-[5px] border-emerald-800" />
              <Icon name="shield" />
              <div className="flex-1">
                <span className="font-semibold text-stone-900">Direct Order Confirmation</span>
                <p className="text-xs text-stone-600 mt-0.5">Order details & verification will be confirmed directly via WhatsApp / SMS</p>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Order Summary Sidebar ─── */}
        <aside className="h-fit rounded-3xl bg-stone-100 p-6 border border-stone-200">
          <h2 className="font-display text-2xl font-semibold">Your order</h2>
          <div className="mt-5 space-y-3 max-h-72 overflow-y-auto pr-1 divide-y divide-stone-200">
            {checkoutItems.map((item, idx) => (
              <div key={idx} className="flex gap-3 pt-3 first:pt-0">
                <img
                  src={item.image || images.sneakers}
                  className="size-14 rounded-xl object-cover shrink-0"
                  alt={item.name}
                />
                <div className="flex-1 text-sm min-w-0">
                  <strong className="text-stone-900 block truncate">{item.name}</strong>
                  <p className="text-xs text-stone-500">
                    {item.size ? `${item.size} · ` : ""}Qty {item.quantity}
                  </p>
                </div>
                <strong className="text-sm shrink-0">
                  Rs. {(item.price * item.quantity).toLocaleString()}
                </strong>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 border-t border-stone-300 pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-stone-600">Subtotal</span>
              <strong>Rs. {subtotal.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-600">Delivery</span>
              <strong>
                {deliveryCharge === 0 ? (
                  <span className="text-emerald-700 font-bold">FREE</span>
                ) : (
                  `Rs. ${deliveryCharge}`
                )}
              </strong>
            </div>
            <div className="flex justify-between text-lg border-t border-stone-200 pt-3">
              <strong className="text-stone-950">Total Amount</strong>
              <strong className="text-emerald-800">Rs. {total.toLocaleString()}</strong>
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 min-h-12 w-full rounded-full bg-stone-950 font-bold text-white transition hover:bg-emerald-900 active:scale-[0.97] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Placing order...
              </>
            ) : (
              "Place Order"
            )}
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-stone-500">
            <Icon name="shield" size={15} />
            Your information is securely protected
          </p>
        </aside>
      </form>
    </main>
  );
}
