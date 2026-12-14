import { useState, useEffect } from "react";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import SectionTitle from "@/components/ui/SectionTitle";
import TrustBadges from "@/components/ui/TrustBadges";
import type { Page, Product } from "@/types";
import {
  categories,
  products,
  WHATSAPP_URL,
  STORE_NAME,
} from "@/data";

interface HomePageProps {
  go: (p: Page, category?: string, product?: Product) => void;
  add?: (product: Product, quantity?: number, size?: string) => void;
}

export default function HomePage({ go }: HomePageProps) {
  // Hero Showcase: Exactly 1 featured product from EACH category
  const heroProducts: Product[] = [
    products.find((p) => p.category === "Watches") || products[0],
    products.find((p) => p.category === "Slippers") || products[1],
    products.find((p) => p.category === "Thrift Shoes") || products[2],
    products.find((p) => p.category === "Makeup") || products[3],
  ];

  const [activeHeroIdx, setActiveHeroIdx] = useState(0);

  // Auto-slide hero featured product every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHeroIdx((prev) => (prev + 1) % heroProducts.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroProducts.length]);

  const activeProduct = heroProducts[activeHeroIdx];

  // Verified Customer Reviews
  const reviews = [
    {
      name: "Hamza Khan",
      city: "Karachi",
      rating: 5,
      date: "2 days ago",
      product: "Obsidian Classic Watch",
      comment:
        "Bohot zabardast packaging thi! Watch bilkul original premium lag rahi hai. 2 din mein TCS se parcel receive hua COD pe. Highly recommended!",
    },
    {
      name: "Bilal Ahmed",
      city: "Lahore",
      rating: 5,
      date: "3 days ago",
      product: "Cloud Runner Sneakers",
      comment:
        "Shoes quality exceeded expectations. Size perfectly fit hua aur sole bohot soft hai jogging ke liye. Shukriya APNA BAZAAR!",
    },
    {
      name: "Ayesha Malik",
      city: "Islamabad",
      rating: 5,
      date: "Yesterday",
      product: "Velvet Matte Lip Color",
      comment:
        "100% genuine shade and long-lasting! Customer support on WhatsApp was very helpful and responsive throughout the order delivery.",
    },
  ];

  return (
    <main className="overflow-hidden">
      {/* ─── Top Live Announcement Ticker ─── */}
      <aside aria-label="Announcement" className="border-b border-emerald-800/10 bg-emerald-950 py-2.5 text-xs font-semibold text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 text-center">
          <span className="flex size-2 rounded-full bg-emerald-400 animate-pulse" />
          <p className="tracking-wide">
            🎉 Mega Sale Live — FREE Delivery on all orders over Rs. 5,000 across Pakistan!
          </p>
        </div>
      </aside>

      {/* ─── Hero Section with Interactive Showcase & Animations ─── */}
      <section className="relative border-b border-stone-200/80 bg-gradient-to-b from-stone-50 via-white to-stone-50/70 py-12 lg:py-20">
        {/* Ambient Glowing Background Orbs */}
        <div className="pointer-events-none absolute -left-20 top-10 size-80 rounded-full bg-emerald-200/40 blur-3xl animate-pulse-slow" />
        <div className="pointer-events-none absolute -right-20 top-20 size-96 rounded-full bg-amber-200/35 blur-3xl animate-pulse-slow" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Text, Value Props & CTAs */}
          <div className="text-center lg:col-span-7 lg:text-left">
            {/* Hero Main Headline with Animated Gradient Accent */}
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-stone-950 sm:text-6xl md:text-6xl lg:text-7xl">
              Everything you love,{" "}
              <span className="block italic bg-gradient-to-r from-emerald-800 via-teal-600 to-amber-700 bg-clip-text text-transparent animate-gradient">
                all in one place.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base text-stone-600 sm:text-lg leading-relaxed mx-auto lg:mx-0">
              Welcome to <strong>{STORE_NAME}</strong>. Handpicked luxury watches, traditional comfort footwear, quality thrift shoes, and premium makeup essentials delivered with Cash on Delivery nationwide.
            </p>

            {/* Interactive Animated Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Button
                onClick={() => go("shop")}
                className="group relative h-13 px-8 text-base font-bold shadow-xl shadow-stone-950/15 transition-all duration-300 hover:scale-105 active:scale-95 hover:shadow-emerald-950/20"
              >
                <span>Shop Collection</span>
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">
                  <Icon name="arrow" size={18} />
                </span>
              </Button>

              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  className="group h-13 px-7 text-base font-semibold border-stone-300 bg-white/80 hover:border-emerald-600 hover:text-emerald-800 hover:bg-emerald-50/60 shadow-sm transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <span className="transition-transform duration-300 group-hover:scale-125">
                    <Icon name="whatsapp" size={20} className="text-emerald-700" />
                  </span>
                  <span>Order on WhatsApp</span>
                </Button>
              </a>
            </div>

            {/* Live Trust Statistics Grid */}
            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-stone-200/80 pt-6 text-center lg:text-left">
              <div className="transition-transform hover:scale-105">
                <strong className="font-display text-xl font-bold text-stone-900 sm:text-2xl">
                  12,500+
                </strong>
                <p className="text-xs text-stone-500 font-medium">Orders Delivered</p>
              </div>
              <div className="transition-transform hover:scale-105">
                <strong className="font-display text-xl font-bold text-emerald-800 sm:text-2xl">
                  4.9 ★
                </strong>
                <p className="text-xs text-stone-500 font-medium">Customer Rating</p>
              </div>
              <div className="transition-transform hover:scale-105">
                <strong className="font-display text-xl font-bold text-stone-900 sm:text-2xl">
                  100% COD
                </strong>
                <p className="text-xs text-stone-500 font-medium">Pay on Delivery</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Animated Showcase with 1 Product from Each Category */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
            {/* Top-Left Floating Glassmorphism Badge */}
            <div className="absolute -left-4 -top-5 z-20 flex items-center gap-2.5 rounded-2xl border border-white/90 bg-white/95 px-4 py-2.5 shadow-xl backdrop-blur-md animate-float">
              <span className="flex size-7 items-center justify-center rounded-full bg-amber-100 text-amber-600 font-bold text-xs shadow-xs">
                ★
              </span>
              <div className="text-left">
                <strong className="block text-xs font-bold text-stone-900">4.9/5 Rating</strong>
                <span className="text-[10px] text-stone-500 font-medium">2,400+ Verified Reviews</span>
              </div>
            </div>

            {/* Bottom-Right Floating Glassmorphism Badge */}
            <div className="absolute -bottom-5 -right-4 z-20 flex items-center gap-2.5 rounded-2xl border border-white/90 bg-white/95 px-4 py-2.5 shadow-xl backdrop-blur-md animate-float-delayed">
              <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs shadow-xs">
                ✓
              </span>
              <div className="text-left">
                <strong className="block text-xs font-bold text-stone-900">2-4 Days Dispatch</strong>
                <span className="text-[10px] text-stone-500 font-medium">Across All Pakistan</span>
              </div>
            </div>

            {/* Main Interactive Product Showcase Card */}
            <div className="group relative overflow-hidden rounded-[2.5rem] border border-stone-200/90 bg-white p-3.5 shadow-2xl transition duration-500 hover:shadow-emerald-950/15">
              <div
                onClick={() => go("product", undefined, activeProduct)}
                className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] bg-stone-100 cursor-pointer"
                title={`Click to view ${activeProduct.name}`}
              >
                <img
                  key={activeProduct.id}
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  className="size-full object-cover transition-all duration-700 group-hover:scale-105 animate-fade-in"
                />
                
                {/* Floating Category & Badge Tags */}
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm backdrop-blur">
                  {activeProduct.badge || "Featured Pick"}
                </span>
                <span className="absolute right-4 top-4 rounded-full bg-stone-950/85 px-3 py-1 text-xs font-bold text-white shadow-sm backdrop-blur">
                  {activeProduct.category}
                </span>

                {/* Quick Action Overlay Strip */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-white/95 p-3.5 shadow-lg backdrop-blur">
                  <div className="min-w-0 pr-2">
                    <h4 className="truncate font-display text-sm font-bold text-stone-950">
                      {activeProduct.name}
                    </h4>
                    <p className="text-xs font-bold text-emerald-800">
                      Rs. {activeProduct.price.toLocaleString()}{" "}
                      <span className="text-[10px] text-stone-400 font-normal line-through">
                        Rs. {activeProduct.old?.toLocaleString()}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={() => go("product", undefined, activeProduct)}
                    className="shrink-0 rounded-xl bg-stone-950 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:bg-emerald-800 hover:scale-105 active:scale-95"
                  >
                    View Details →
                  </button>
                </div>
              </div>

              {/* Interactive Thumbnail Selector Strip: One product from each category */}
              <div className="mt-3 grid grid-cols-4 gap-2 p-1">
                {heroProducts.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveHeroIdx(idx)}
                    className={`group relative flex flex-col sm:flex-row items-center gap-1.5 rounded-xl border p-1.5 transition-all duration-300 ${
                      activeHeroIdx === idx
                        ? "border-emerald-700 bg-emerald-50/90 shadow-xs ring-1 ring-emerald-700/30"
                        : "border-stone-200/60 bg-stone-50 hover:bg-stone-100"
                    }`}
                    title={`${item.category}: ${item.name}`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-7 rounded-md object-cover"
                    />
                    <span
                      className={`text-[11px] font-bold truncate max-w-full ${
                        activeHeroIdx === idx ? "text-emerald-900" : "text-stone-600"
                      }`}
                    >
                      {item.category.split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Infinite Moving Ticker (Smooth Silky Marquee) ─── */}
      <section aria-label="Features Ticker" className="border-y border-stone-200 bg-stone-950 py-3.5 text-white overflow-hidden whitespace-nowrap">
        <div className="animate-marquee gap-10 text-xs sm:text-sm font-bold tracking-widest uppercase">
          <span>⚡ 2-4 DAYS FAST DISPATCH</span>
          <span className="text-emerald-400">•</span>
          <span>💵 100% CASH ON DELIVERY ACROSS PAKISTAN</span>
          <span className="text-emerald-400">•</span>
          <span>🎁 FREE DELIVERY OVER RS. 5,000</span>
          <span className="text-emerald-400">•</span>
          <span>💬 24/7 WHATSAPP CUSTOMER SUPPORT</span>
          <span className="text-emerald-400">•</span>
          <span>⭐ 10,000+ PARCELS DELIVERED SUCCESSFULLY</span>
          <span className="text-emerald-400">•</span>
          <span>🛡️ 100% ORIGINAL & VERIFIED QUALITY</span>
          <span className="text-emerald-400">•</span>

          {/* Repeat for seamless infinite loop */}
          <span>⚡ 2-4 DAYS FAST DISPATCH</span>
          <span className="text-emerald-400">•</span>
          <span>💵 100% CASH ON DELIVERY ACROSS PAKISTAN</span>
          <span className="text-emerald-400">•</span>
          <span>🎁 FREE DELIVERY OVER RS. 5,000</span>
          <span className="text-emerald-400">•</span>
          <span>💬 24/7 WHATSAPP CUSTOMER SUPPORT</span>
          <span className="text-emerald-400">•</span>
          <span>⭐ 10,000+ PARCELS DELIVERED SUCCESSFULLY</span>
          <span className="text-emerald-400">•</span>
          <span>🛡️ 100% ORIGINAL & VERIFIED QUALITY</span>
          <span className="text-emerald-400">•</span>
        </div>
      </section>

      {/* ─── Shop By Category Section with Zoom Effects ─── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionTitle
          eyebrow="Curated Collections"
          title="Shop by Category"
          copy="Explore our premium ranges designed for style, comfort, and everyday perfection."
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.map((cat) => (
            <article
              key={cat.name}
              onClick={() => go("shop", cat.name)}
              className="group relative cursor-pointer overflow-hidden rounded-3xl bg-stone-200 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
              title={`Shop ${cat.name}`}
            >
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-300 group-hover:opacity-95" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
                <span className="inline-block text-[11px] font-bold tracking-wider uppercase text-emerald-300 mb-1">
                  Collection
                </span>
                <h3 className="font-display text-xl font-semibold sm:text-2xl transition-colors group-hover:text-emerald-200">
                  {cat.name}
                </h3>
                <p className="mt-1 hidden text-xs text-white/80 sm:block">
                  {cat.copy}
                </p>
                <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-white transition-all duration-200 group-hover:gap-3 group-hover:text-emerald-300">
                  Explore Collection <Icon name="arrow" size={15} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ─── Verified Customer Reviews / Social Proof ─── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl border border-stone-200/80 bg-stone-50/70 p-8 sm:p-12 shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Verified Feedback
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">
              Loved by Customers Across Pakistan
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Real feedback from shoppers who ordered directly with Cash on Delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex text-amber-500 text-sm">
                      {"★".repeat(r.rating)}
                    </div>
                    <span className="text-[11px] text-stone-400 font-medium">
                      {r.date}
                    </span>
                  </div>
                  <p className="text-sm text-stone-700 leading-relaxed italic mb-4">
                    "{r.comment}"
                  </p>
                </div>

                <div className="border-t border-stone-100 pt-3 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs text-stone-900">{r.name}</h5>
                    <span className="text-[11px] text-emerald-700 font-medium">
                      📍 {r.city} • Verified Buyer
                    </span>
                  </div>
                  <span className="text-[10px] bg-stone-100 px-2 py-0.5 rounded-full text-stone-600 font-medium truncate max-w-[110px]">
                    {r.product}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Trust Badges ─── */}
      <TrustBadges />
    </main>
  );
}
