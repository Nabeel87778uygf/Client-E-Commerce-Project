import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import SectionTitle from "@/components/ui/SectionTitle";
import type { Page, CartItem, Product } from "@/types";
import { WHATSAPP_URL, DELIVERY_CHARGE, FREE_DELIVERY_THRESHOLD } from "@/data";

interface CartPageProps {
  cart: CartItem[];
  updateQuantity: (productId: number, quantity: number, size?: string) => void;
  removeFromCart: (productId: number, size?: string) => void;
  go: (p: Page, category?: string, product?: Product) => void;
}

export default function CartPage({
  cart,
  updateQuantity,
  removeFromCart,
  go,
}: CartPageProps) {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const isFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = isFreeDelivery || cart.length === 0 ? 0 : DELIVERY_CHARGE;
  const total = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionTitle
        eyebrow="Your shopping cart"
        title="Shopping Cart"
        copy={
          totalItems > 0
            ? `${totalItems} item${totalItems === 1 ? "" : "s"} reserved for you`
            : "Your cart is currently empty"
        }
      />

      {cart.length === 0 ? (
        /* ─── Empty Cart State ─── */
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-stone-50/70 p-12 text-center sm:p-16">
          <div className="flex size-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <Icon name="bag" size={36} />
          </div>
          <h3 className="mt-6 font-display text-2xl font-bold text-stone-950 sm:text-3xl">
            Aapka Cart Abhi Khali Hai
          </h3>
          <p className="mt-2 max-w-md text-sm text-stone-600 sm:text-base">
            Aapne abhi tak koi item cart mein add nahi kiya. Hamari behtareen products explore karein aur apni pasandeeda cheezein shopping cart mein daalein!
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              className="h-12 px-8 text-base font-bold"
              onClick={() => go("shop")}
            >
              Start Shopping Now <Icon name="arrow" size={18} />
            </Button>
            <Button
              variant="outline"
              className="h-12 px-6 text-base"
              onClick={() => go("home")}
            >
              Back to Home
            </Button>
          </div>
        </div>
      ) : (
        /* ─── Active Cart ─── */
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* Items List */}
          <div>
            {/* Free Delivery Banner */}
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2 text-emerald-900">
                  <Icon name="truck" size={18} />
                  {isFreeDelivery ? (
                    <span>
                      🎉 <strong>Mubarak!</strong> You unlocked{" "}
                      <strong>FREE Delivery</strong> across Pakistan!
                    </span>
                  ) : (
                    <span>
                      Add <strong>Rs. {remainingForFreeDelivery.toLocaleString()}</strong> more to get <strong>FREE Delivery!</strong>
                    </span>
                  )}
                </span>
                <span className="font-bold text-emerald-800">
                  {progressPercent}%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-emerald-200/70">
                <div
                  className="h-full rounded-full bg-emerald-700 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-stone-200">
              {cart.map((item, idx) => {
                const itemTotal = item.product.price * item.quantity;
                return (
                  <article
                    key={`${item.product.id}-${item.size || "std"}-${idx}`}
                    className="flex gap-4 py-6 first:pt-0"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      onClick={() => go("product", undefined, item.product)}
                      className="size-24 cursor-pointer rounded-2xl object-cover transition hover:opacity-90 sm:size-32"
                    />
                    <div className="flex flex-1 flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                              {item.product.category}
                            </span>
                            <h3
                              onClick={() => go("product", undefined, item.product)}
                              className="mt-0.5 cursor-pointer font-display text-lg font-semibold text-stone-950 transition hover:text-emerald-700 sm:text-xl"
                            >
                              {item.product.name}
                            </h3>
                          </div>
                          <button
                            aria-label="Remove item"
                            onClick={() =>
                              removeFromCart(item.product.id, item.size)
                            }
                            className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-rose-600"
                            title="Remove from cart"
                          >
                            <Icon name="trash" size={18} />
                          </button>
                        </div>
                        {item.size && (
                          <p className="mt-1 text-xs font-medium text-stone-600 sm:text-sm">
                            Option/Size:{" "}
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 font-semibold text-stone-800">
                              {item.size}
                            </span>
                          </p>
                        )}
                        <p className="mt-1 text-sm font-medium text-stone-500">
                          Rs. {item.product.price.toLocaleString()} each
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        {/* Quantity controls */}
                        <div className="flex items-center rounded-xl border border-stone-300 bg-white">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity - 1,
                                item.size
                              )
                            }
                            className="p-2 transition hover:text-emerald-700"
                            title="Decrease quantity"
                          >
                            <Icon name="minus" size={15} />
                          </button>
                          <span className="w-8 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity + 1,
                                item.size
                              )
                            }
                            className="p-2 transition hover:text-emerald-700"
                            title="Increase quantity"
                          >
                            <Icon name="plus" size={15} />
                          </button>
                        </div>

                        {/* Item Total */}
                        <strong className="text-base font-bold text-stone-950 sm:text-lg">
                          Rs. {itemTotal.toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-6">
              <button
                onClick={() => go("shop")}
                className="inline-flex items-center gap-2 text-sm font-bold text-stone-700 transition hover:gap-3 hover:text-emerald-800"
              >
                ← Continue shopping
              </button>
              <button
                onClick={() => {
                  cart.forEach((i) => removeFromCart(i.product.id, i.size));
                }}
                className="text-xs font-semibold text-stone-400 transition hover:text-rose-600"
              >
                Clear entire cart
              </button>
            </div>
          </div>

          {/* ─── Order Summary Sidebar ─── */}
          <aside className="h-fit rounded-3xl border border-stone-200 bg-stone-100 p-6">
            <h2 className="font-display text-2xl font-semibold">Order summary</h2>
            <div className="mt-6 space-y-3.5 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-600">
                  Subtotal ({totalItems} item{totalItems === 1 ? "" : "s"})
                </span>
                <strong>Rs. {subtotal.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Delivery charges</span>
                <strong>
                  {isFreeDelivery ? (
                    <span className="font-bold text-emerald-700">FREE</span>
                  ) : (
                    `Rs. ${DELIVERY_CHARGE}`
                  )}
                </strong>
              </div>
              <div className="flex justify-between border-t border-stone-300 pt-3.5 text-lg font-bold">
                <span className="text-stone-950">Total Amount</span>
                <span className="text-emerald-800">
                  Rs. {total.toLocaleString()}
                </span>
              </div>
            </div>

            <Button
              className="mt-6 w-full h-12 text-base font-bold"
              onClick={() => go("checkout")}
            >
              Proceed to Checkout <Icon name="arrow" size={18} />
            </Button>

            <div className="mt-4 rounded-xl bg-white/70 p-3 text-center text-xs text-stone-600 border border-stone-200">
              <p className="font-semibold text-stone-800">
                💵 Cash on Delivery (COD) Available
              </p>
              <p className="mt-0.5">Pay when parcel arrives at your doorstep</p>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-emerald-800 transition hover:text-emerald-700"
            >
              <Icon name="whatsapp" size={18} />
              Need help? Chat on WhatsApp
            </a>
          </aside>
        </div>
      )}
    </main>
  );
}
