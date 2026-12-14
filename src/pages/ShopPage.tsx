import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/icons/Icon";
import SectionTitle from "@/components/ui/SectionTitle";
import ProductCard from "@/components/product/ProductCard";
import type { Page, Product } from "@/types";
import { getStoreProducts } from "@/lib/db";

const categoryFilters = [
  { label: "All Products", icon: "🛍️" },
  { label: "Watches", icon: "⌚" },
  { label: "Slippers", icon: "👡" },
  { label: "Thrift Shoes", icon: "👟" },
  { label: "Makeup", icon: "💄" },
];

interface ShopPageProps {
  go: (p: Page, category?: string, product?: Product) => void;
  add: (product: Product, quantity?: number, size?: string) => void;
  initialCategory?: string;
}

export default function ShopPage({
  go,
  add,
  initialCategory = "All Products",
}: ShopPageProps) {
  const [productList, setProductList] = useState<Product[]>(getStoreProducts);
  const [cat, setCat] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("popular");

  useEffect(() => {
    if (initialCategory) {
      setCat(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    const handleUpdate = () => setProductList(getStoreProducts());
    window.addEventListener("varya:productsupdated", handleUpdate);
    return () => window.removeEventListener("varya:productsupdated", handleUpdate);
  }, []);

  // Filter and sort products
  const shown = useMemo(() => {
    const filtered = productList.filter(
      (p) =>
        (cat === "All Products" || p.category === cat) &&
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    // Apply sorting
    return filtered.sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "best-rated") return (b.rating || 0) - (a.rating || 0);
      if (sortBy === "newest") return b.id - a.id;
      return 0; // Default popular
    });
  }, [productList, cat, search, sortBy]);

  // Count items per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      "All Products": productList.length,
    };
    for (const p of productList) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [productList]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6">
      <SectionTitle
        eyebrow="The Apna Bazaar Collection"
        title="Shop All Products"
        copy="Curated essentials, honest prices, and fast nationwide Cash on Delivery."
      />

      {/* Search & Sort bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 items-center gap-3 rounded-full border border-stone-300 bg-white px-5 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-700/20 shadow-xs">
          <Icon name="search" size={18} className="text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search watches, slippers, shoes, makeup..."
            className="min-h-12 w-full bg-transparent text-sm outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-xs text-stone-400 hover:text-stone-700"
            >
              ✕
            </button>
          )}
        </label>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="min-h-12 rounded-full border border-stone-300 bg-white px-5 text-sm font-medium transition hover:border-stone-400 outline-none cursor-pointer shadow-xs focus:border-emerald-700"
        >
          <option value="popular">Sort: Popular</option>
          <option value="newest">Newest Arrivals</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="best-rated">Best Rated ★</option>
        </select>
      </div>

      {/* Category filters — Mobile Optimized with smooth swipe & zero ugly scrollbars */}
      <div className="relative mb-8">
        <div className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1 -mx-1">
          {categoryFilters.map((c) => {
            const count = categoryCounts[c.label] || 0;
            const isActive = cat === c.label;

            return (
              <button
                key={c.label}
                onClick={() => setCat(c.label)}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-95 ${
                  isActive
                    ? "bg-stone-950 text-white shadow-md ring-2 ring-stone-950/20"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200/80 border border-stone-200/60"
                }`}
              >
                <span>{c.icon}</span>
                <span>{c.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-stone-200 text-stone-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Category Status Bar */}
      <div className="mb-6 flex items-center justify-between text-xs text-stone-500 font-medium">
        <span>
          Showing <strong>{shown.length}</strong> {shown.length === 1 ? "product" : "products"} in{" "}
          <strong className="text-stone-900">{cat}</strong>
        </span>
        {cat !== "All Products" && (
          <button
            onClick={() => setCat("All Products")}
            className="text-emerald-800 hover:underline font-semibold"
          >
            Show All
          </button>
        )}
      </div>

      {/* Product grid */}
      {shown.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} go={go} add={add} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 py-20 text-center">
          <Icon name="search" size={44} className="text-stone-300" />
          <p className="mt-4 text-base font-semibold text-stone-700">
            No products found matching "{search}"
          </p>
          <p className="mt-1 text-xs text-stone-400">
            Try a different search term or select another category above.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setCat("All Products");
            }}
            className="mt-4 rounded-full bg-stone-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
          >
            Reset Filters
          </button>
        </div>
      )}
    </main>
  );
}
