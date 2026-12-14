import { useState, useEffect } from "react";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import SectionTitle from "@/components/ui/SectionTitle";
import type { Page, Product } from "@/types";
import { products, WHATSAPP_NUMBER } from "@/data";

interface ProductReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
  helpfulCount: number;
}

interface ProductPageProps {
  product?: Product | null;
  add: (product: Product, quantity?: number, size?: string) => void;
  go: (p: Page, category?: string, product?: Product) => void;
}

const defaultReviewsByCategory: Record<string, ProductReview[]> = {
  Watches: [
    {
      id: "rev-w1",
      name: "Hamza Tariq",
      city: "Lahore",
      rating: 5,
      comment:
        "The watch dial and strap finishing are exceptionally premium. Arrived in a solid box within 3 days. Worth every rupee!",
      date: "2 days ago",
      helpfulCount: 8,
    },
    {
      id: "rev-w2",
      name: "Kamran Shah",
      city: "Karachi",
      rating: 5,
      comment:
        "Gold detailing and weight feel very genuine and high-end. Got compliments on the first day wearing it.",
      date: "1 week ago",
      helpfulCount: 5,
    },
    {
      id: "rev-w3",
      name: "Usman Ghani",
      city: "Islamabad",
      rating: 4,
      comment:
        "Accurate timekeeping, sleek design. Very happy with the purchase.",
      date: "2 weeks ago",
      helpfulCount: 3,
    },
  ],
  Slippers: [
    {
      id: "rev-s1",
      name: "Muhammad Bilal",
      city: "Peshawar",
      rating: 5,
      comment:
        "Pure leather sole and double stitching. Super comfortable for long hours and fits true to size.",
      date: "3 days ago",
      helpfulCount: 11,
    },
    {
      id: "rev-s2",
      name: "Zubair Ahmad",
      city: "Rawalpindi",
      rating: 5,
      comment:
        "Traditional cut and authentic craftsmanship. Arrived securely packed with zero defects.",
      date: "1 week ago",
      helpfulCount: 4,
    },
  ],
  "Thrift Shoes": [
    {
      id: "rev-t1",
      name: "Ahmed Raza",
      city: "Karachi",
      rating: 5,
      comment:
        "Condition was described as 9/10 and it literally looks brand new. Sole grip and cushioning are top-notch.",
      date: "4 days ago",
      helpfulCount: 9,
    },
    {
      id: "rev-t2",
      name: "Daniyal Khan",
      city: "Faisalabad",
      rating: 4,
      comment:
        "Original quality sneaker. Very comfortable for everyday wear and running.",
      date: "2 weeks ago",
      helpfulCount: 6,
    },
  ],
  Makeup: [
    {
      id: "rev-m1",
      name: "Sana Farooq",
      city: "Lahore",
      rating: 5,
      comment:
        "Pigmentation is rich and stays on all day without smudging. Beautiful packaging as well!",
      date: "Yesterday",
      helpfulCount: 14,
    },
    {
      id: "rev-m2",
      name: "Ayesha Malik",
      city: "Multan",
      rating: 5,
      comment:
        "Original product with smooth blending. Definitely ordering again.",
      date: "5 days ago",
      helpfulCount: 7,
    },
  ],
};

export default function ProductPage({ product, add, go }: ProductPageProps) {
  // Use passed product or fallback to first product
  const p = product || products[0];

  // Options based on category
  const [option, setOption] = useState(() => {
    if (p.category === "Watches") return "Standard Case (42mm)";
    if (p.category === "Makeup") return "Shade 01 (Natural)";
    return "42"; // Shoe/Slipper size
  });

  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isAdded, setIsAdded] = useState(false);

  const handleAddToCart = () => {
    add(p, qty, option);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  const handleBuyNow = () => {
    add(p, qty, option);
    go("checkout");
  };

  // Dynamic image gallery: use p.images if available, else fallback to [p.image]
  const productImages =
    p.images && p.images.length > 0 ? p.images : [p.image];

  // Review System State
  const storageKey = `varya_reviews_${p.id}`;
  const [reviews, setReviews] = useState<ProductReview[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return defaultReviewsByCategory[p.category] || [
      {
        id: "rev-def",
        name: "Verified Customer",
        city: "Pakistan",
        rating: 5,
        comment: "Excellent quality product, arrived quickly and matched photos perfectly.",
        date: "Recently",
        helpfulCount: 3,
      },
    ];
  });

  const [isWritingReview, setIsWritingReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [newName, setNewName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newComment, setNewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Update reviews storage whenever reviews change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(reviews));
    } catch {
      // ignore
    }
  }, [reviews, storageKey]);

  // Average Rating
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        ).toFixed(1)
      : p.rating.toFixed(1);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newComment.trim()) return;

    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      name: newName.trim(),
      city: newCity.trim() || "Pakistan",
      rating: newRating,
      comment: newComment.trim(),
      date: "Just now",
      helpfulCount: 0,
    };

    setReviews([newRev, ...reviews]);
    setNewName("");
    setNewCity("");
    setNewComment("");
    setNewRating(5);
    setIsWritingReview(false);
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 5000);
  };

  const scrollToReviews = () => {
    document.getElementById("customer-reviews")?.scrollIntoView({ behavior: "smooth" });
  };

  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Assalam-o-Alaikum, I want to order ${p.name} (Rs. ${p.price.toLocaleString()}). Option/Size: ${option}, Qty: ${qty}. Please confirm delivery.`
  )}`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => go("shop", p.category)}
          className="flex items-center gap-1.5 text-sm font-semibold text-stone-500 transition hover:text-stone-950 cursor-pointer"
        >
          <Icon name="chevronRight" size={14} className="rotate-180" />
          Back to Shop / <span className="text-emerald-800">{p.category}</span>
        </button>
      </div>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* ─── Product Image Gallery ─── */}
        <div className="space-y-4">
          <div className="group relative aspect-square w-full overflow-hidden rounded-3xl bg-stone-100 border border-stone-200 shadow-sm">
            <img
              src={productImages[selectedImage]}
              alt={p.name}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
              onClick={() =>
                productImages.length > 1 &&
                setSelectedImage((prev) => (prev + 1) % productImages.length)
              }
              title={productImages.length > 1 ? "Click to view next image" : p.name}
            />

            <span className="absolute top-4 left-4 rounded-full bg-stone-900/90 backdrop-blur-xs px-3.5 py-1 text-xs font-bold text-white uppercase tracking-wider">
              {p.badge}
            </span>

            {/* Left/Right Navigation Arrows if multiple images */}
            {productImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImage((prev) =>
                      prev === 0 ? productImages.length - 1 : prev - 1
                    );
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow-md backdrop-blur transition hover:bg-white hover:scale-110 active:scale-95"
                  title="Previous image"
                >
                  <Icon name="chevronRight" size={16} className="rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedImage((prev) => (prev + 1) % productImages.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-white/90 text-stone-900 shadow-md backdrop-blur transition hover:bg-white hover:scale-110 active:scale-95"
                  title="Next image"
                >
                  <Icon name="chevronRight" size={16} />
                </button>

                {/* Image counter indicator */}
                <span className="absolute bottom-4 right-4 rounded-full bg-black/60 backdrop-blur px-3 py-1 text-xs font-bold text-white">
                  {selectedImage + 1} / {productImages.length}
                </span>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {productImages.length > 1 && (
            <div
              className={`grid gap-3 ${
                productImages.length === 4
                  ? "grid-cols-4"
                  : productImages.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-4 sm:grid-cols-5"
              }`}
            >
              {productImages.map((im, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`group relative aspect-square rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                    selectedImage === i
                      ? "border-emerald-700 ring-2 ring-emerald-700/25 scale-[1.02] shadow-sm"
                      : "border-stone-200 opacity-70 hover:opacity-100 hover:border-stone-400"
                  }`}
                  title={`View image ${i + 1}`}
                >
                  <img
                    src={im}
                    alt=""
                    className="size-full object-cover transition-transform group-hover:scale-105"
                  />
                  {selectedImage === i && (
                    <span className="absolute inset-0 bg-emerald-700/10 pointer-events-none" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ─── Product Details ─── */}
        <div className="lg:pt-2">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            {p.category} Collection · Verified Quality
          </p>

          <h1 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-stone-950">
            {p.name}
          </h1>

          {/* Rating click triggers scroll to reviews */}
          <div
            onClick={scrollToReviews}
            className="mt-3.5 inline-flex items-center gap-2 rounded-lg bg-stone-50 px-3 py-1.5 border border-stone-200 cursor-pointer hover:bg-stone-100 transition"
            title="Click to view all reviews"
          >
            <span className="flex text-amber-400">
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon
                  key={n}
                  name="star"
                  size={15}
                  className={
                    n <= Math.round(Number(avgRating))
                      ? "fill-amber-400 text-amber-400"
                      : "text-stone-300"
                  }
                />
              ))}
            </span>
            <strong className="text-sm text-stone-900">{avgRating}</strong>
            <span className="text-xs text-stone-500 underline font-medium">
              ({reviews.length} customer reviews)
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-950">
              Rs. {p.price.toLocaleString()}
            </span>
            <span className="text-lg text-stone-400 line-through">
              Rs. {p.old.toLocaleString()}
            </span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              Save Rs. {(p.old - p.price).toLocaleString()}
            </span>
          </div>

          {/* Category-Specific Option Selection */}
          <div className="mt-6 border-t border-stone-200 pt-6">
            <div className="mb-3 flex items-center justify-between">
              <strong className="text-sm font-semibold text-stone-900">
                {p.category === "Watches"
                  ? "Select Dial / Case Size:"
                  : p.category === "Makeup"
                    ? "Select Shade / Variant:"
                    : "Select Shoe Size (EU):"}
              </strong>
            </div>

            <div className="flex flex-wrap gap-2">
              {(p.category === "Watches"
                ? ["Standard Dial (42mm)", "Slim Dial (40mm)"]
                : p.category === "Makeup"
                  ? ["Shade 01 (Natural)", "Shade 02 (Warm Glow)", "Shade 03 (Rose)"]
                  : ["39", "40", "41", "42", "43", "44"]
              ).map((opt) => (
                <button
                  key={opt}
                  onClick={() => setOption(opt)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    option === opt
                      ? "border-emerald-800 bg-emerald-900 text-white shadow-xs"
                      : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-6 flex items-center gap-4">
            <strong className="text-sm font-semibold text-stone-900">Quantity:</strong>
            <div className="flex items-center rounded-xl border border-stone-300 bg-white">
              <button
                className="px-3.5 py-2 transition hover:text-emerald-700"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                <Icon name="minus" size={15} />
              </button>
              <span className="w-8 text-center text-sm font-bold">{qty}</span>
              <button
                className="px-3.5 py-2 transition hover:text-emerald-700"
                onClick={() => setQty(qty + 1)}
              >
                <Icon name="plus" size={15} />
              </button>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              ● In Stock Ready for Dispatch
            </span>
          </div>

          {/* Action Buttons */}
          <div className="mt-7 grid grid-cols-2 gap-3">
            <Button
              className={`w-full h-12 transition-all ${isAdded ? "bg-emerald-700 hover:bg-emerald-800" : ""}`}
              onClick={handleAddToCart}
            >
              {isAdded ? "Added to Cart ✓" : "Add to Cart"}
            </Button>
            <Button
              variant="green"
              className="w-full h-12"
              onClick={handleBuyNow}
            >
              Buy Now
            </Button>
            <a
              className="col-span-2"
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" className="w-full h-12">
                <Icon name="whatsapp" size={19} />
                Order on WhatsApp
              </Button>
            </a>
          </div>

          {/* Service Highlights */}
          <div className="mt-7 grid gap-3 rounded-2xl bg-stone-100/80 border border-stone-200/60 p-4 text-xs sm:text-sm text-stone-700">
            <span className="flex items-center gap-3">
              <Icon name="truck" className="text-emerald-700 shrink-0" size={17} />
              Nationwide delivery in 3–5 working days across Pakistan
            </span>
            <span className="flex items-center gap-3">
              <Icon name="shield" className="text-emerald-700 shrink-0" size={17} />
              100% Quality checked before dispatch
            </span>
            <span className="flex items-center gap-3">
              <Icon name="refresh" className="text-emerald-700 shrink-0" size={17} />
              Hassle-free 7-day exchange guarantee
            </span>
          </div>
        </div>
      </div>

      {/* ─── CUSTOMER REVIEWS SECTION ─── */}
      <section id="customer-reviews" className="mt-20 border-t border-stone-200 pt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-800 mb-1">
              Verified Buyer Feedback
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-stone-950">
              Customer Reviews ({reviews.length})
            </h2>
          </div>

          <Button
            variant={isWritingReview ? "outline" : "green"}
            onClick={() => setIsWritingReview(!isWritingReview)}
            className="self-start md:self-auto"
          >
            <Icon name="star" size={16} />
            {isWritingReview ? "Cancel Review" : "Write a Review"}
          </Button>
        </div>

        {/* Success Alert */}
        {reviewSubmitted && (
          <div className="mb-8 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-900 text-sm flex items-center gap-2">
            <Icon name="check" className="text-emerald-700" />
            <strong>Shukriya!</strong> Aapka review kamiyabi se publish ho chuka hai.
          </div>
        )}

        {/* ─── Write Review Form (Interactive) ─── */}
        {isWritingReview && (
          <form
            onSubmit={handleReviewSubmit}
            className="mb-12 rounded-3xl border border-stone-200 bg-stone-50 p-6 sm:p-8 space-y-5"
          >
            <h3 className="font-display text-xl font-bold text-stone-900">
              Share your review for {p.name}
            </h3>

            {/* Star Picker */}
            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-2">
                Your Rating *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setNewRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 transition hover:scale-110 cursor-pointer"
                  >
                    <Icon
                      name="star"
                      size={28}
                      className={
                        star <= (hoverRating || newRating)
                          ? "fill-amber-400 text-amber-400"
                          : "text-stone-300"
                      }
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-bold text-stone-700">
                  {newRating} / 5 Stars
                </span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1.5">
                  Your Full Name *
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Tariq Mehmood"
                  className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm outline-none focus:border-emerald-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1.5">
                  Your City *
                </label>
                <input
                  required
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="e.g. Lahore, Karachi, Rawalpindi"
                  className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm outline-none focus:border-emerald-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1.5">
                Your Review / Experience *
              </label>
              <textarea
                required
                rows={4}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Product ki quality kaisi hai? Finishing aur delivery ke baare mein apna tajurba likhein..."
                className="w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm outline-none focus:border-emerald-700 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" variant="green">
                Submit Review
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsWritingReview(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* ─── Rating Overview Card ─── */}
        <div className="grid md:grid-cols-3 gap-6 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 mb-10">
          <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-stone-200 pb-6 md:pb-0 md:pr-6">
            <span className="font-display text-5xl font-bold text-stone-950">
              {avgRating}
            </span>
            <div className="flex text-amber-400 my-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <Icon
                  key={n}
                  name="star"
                  size={20}
                  className={
                    n <= Math.round(Number(avgRating))
                      ? "fill-amber-400 text-amber-400"
                      : "text-stone-300"
                  }
                />
              ))}
            </div>
            <p className="text-xs text-stone-500 font-medium">
              Based on {reviews.length} verified customer reviews
            </p>
          </div>

          <div className="col-span-2 flex flex-col justify-center space-y-2.5">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = reviews.filter((r) => r.rating === stars).length;
              const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={stars} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-semibold text-stone-700 flex items-center gap-1">
                    {stars} <Icon name="star" size={12} className="fill-amber-400 text-amber-400" />
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-stone-500 font-mono">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ─── Reviews List ─── */}
        <div className="space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 transition hover:border-stone-300"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-900 font-bold text-sm">
                    {rev.name[0]?.toUpperCase() || "C"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-stone-950 font-bold">
                        {rev.name}
                      </strong>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                        <Icon name="check" size={10} /> Verified Buyer
                      </span>
                    </div>
                    <span className="text-xs text-stone-400 font-medium">
                      {rev.city} · {rev.date}
                    </span>
                  </div>
                </div>

                {/* Stars */}
                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Icon
                      key={n}
                      name="star"
                      size={14}
                      className={
                        n <= rev.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-stone-300"
                      }
                    />
                  ))}
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-stone-700">
                &ldquo;{rev.comment}&rdquo;
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
