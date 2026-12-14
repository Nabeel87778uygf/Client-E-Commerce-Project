import { useState } from "react";
import Icon from "@/components/icons/Icon";
import type { Product, Page } from "@/types";

interface ProductCardProps {
  product: Product;
  go: (p: Page, category?: string, product?: Product) => void;
  add: (product: Product, quantity?: number, size?: string) => void;
}

export default function ProductCard({ product, go, add }: ProductCardProps) {
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    add(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="group min-w-0">
      <div
        onClick={() => go("product", undefined, product)}
        className="relative cursor-pointer overflow-hidden rounded-3xl bg-stone-100"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-800 shadow-sm">
          {product.badge}
        </span>
        <button
          aria-label="Add to wishlist"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-3 top-3 rounded-full bg-white p-2.5 shadow-sm transition-transform duration-200 hover:scale-110"
        >
          <Icon name="heart" size={18} />
        </button>
        <button
          onClick={handleAddToCart}
          className={`absolute inset-x-3 bottom-3 translate-y-16 rounded-full py-3 text-sm font-semibold text-white transition-all duration-300 group-hover:translate-y-0 max-md:translate-y-0 ${
            added
              ? "bg-emerald-700 !translate-y-0"
              : "bg-stone-950 hover:bg-emerald-900"
          }`}
        >
          {added ? "Added to Cart ✓" : "Add to Cart"}
        </button>
      </div>
      <button
        onClick={() => go("product", undefined, product)}
        className="mt-4 block w-full text-left cursor-pointer"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            {product.category}
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold">
            <Icon
              name="star"
              size={13}
              className="fill-amber-400 stroke-amber-400"
            />
            {product.rating}
          </span>
        </div>
        <h3 className="mt-1.5 font-display text-lg font-semibold text-stone-950">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <span className="font-bold text-stone-950">
            Rs. {product.price.toLocaleString()}
          </span>
          <span className="text-sm text-stone-400 line-through">
            Rs. {product.old.toLocaleString()}
          </span>
        </div>
      </button>
    </article>
  );
}
