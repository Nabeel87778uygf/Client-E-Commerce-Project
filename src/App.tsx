import { useState, useEffect } from "react";
import type { Page, Product, CartItem } from "@/types";
import { WHATSAPP_URL } from "@/data";
import Icon from "@/components/icons/Icon";

// Layout
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

// Pages
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import ProductPage from "@/pages/ProductPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import SuccessPage from "@/pages/SuccessPage";
import AboutPage, { ContactPage } from "@/pages/AboutPage";
import TrackOrderPage from "@/pages/TrackOrderPage";
import AdminPage from "@/pages/AdminPage";

function getInitialPage(): Page {
  if (typeof window === "undefined") return "home";

  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();

  // Match /admin or /admin/ or #admin or #/admin
  if (
    path === "/admin" ||
    path === "/admin/" ||
    path.startsWith("/admin") ||
    hash === "#admin" ||
    hash === "#/admin"
  ) {
    return "admin";
  }

  // Match /track or #track
  if (
    path === "/track" ||
    path === "/track/" ||
    path.startsWith("/track") ||
    hash === "#track"
  ) {
    return "track";
  }

  // Match /shop
  if (path === "/shop" || hash === "#shop") return "shop";
  if (path === "/cart" || hash === "#cart") return "cart";
  if (path === "/contact" || hash === "#contact") return "contact";
  if (path === "/about" || hash === "#about") return "about";

  return "home";
}

export default function App() {
  const [page, setPage] = useState<Page>(getInitialPage);
  const [selectedCategory, setSelectedCategory] = useState<string>("All Products");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // ─── Real Cart State (persisted in localStorage) ───
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("varya_cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Added to cart feedback toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("varya_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Listen to popstate (back/forward in browser) and hash changes
  useEffect(() => {
    const handleUrlChange = () => {
      setPage(getInitialPage());
    };

    window.addEventListener("popstate", handleUrlChange);
    window.addEventListener("hashchange", handleUrlChange);
    return () => {
      window.removeEventListener("popstate", handleUrlChange);
      window.removeEventListener("hashchange", handleUrlChange);
    };
  }, []);

  const go = (next: Page, category?: string, product?: Product) => {
    setPage(next);
    if (category) {
      setSelectedCategory(category);
    } else if (next === "shop" && !category) {
      setSelectedCategory("All Products");
    }
    if (product) {
      setSelectedProduct(product);
    }
    if (typeof window !== "undefined") {
      const targetPath = next === "home" ? "/" : `/${next}`;
      window.history.pushState(null, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ─── Cart Actions ───
  const addToCart = (product: Product, quantity = 1, size?: string) => {
    const chosenSize = size || "Standard";
    setCart((prevCart) => {
      const existingIdx = prevCart.findIndex(
        (item) => item.product.id === product.id && (item.size || "Standard") === chosenSize
      );

      if (existingIdx >= 0) {
        const copy = [...prevCart];
        copy[existingIdx] = {
          ...copy[existingIdx],
          quantity: copy[existingIdx].quantity + quantity,
        };
        return copy;
      }

      return [...prevCart, { product, quantity, size: chosenSize }];
    });

    setToastMessage(`"${product.name}" added to cart!`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const updateQuantity = (productId: number, quantity: number, size?: string) => {
    const chosenSize = size || "Standard";
    setCart((prevCart) => {
      if (quantity <= 0) {
        return prevCart.filter(
          (item) => !(item.product.id === productId && (item.size || "Standard") === chosenSize)
        );
      }
      return prevCart.map((item) => {
        if (item.product.id === productId && (item.size || "Standard") === chosenSize) {
          return { ...item, quantity };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: number, size?: string) => {
    const chosenSize = size || "Standard";
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.product.id === productId && (item.size || "Standard") === chosenSize)
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("varya_cart");
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Admin has its own layout and security login gate
  if (page === "admin") return <AdminPage go={go} />;

  return (
    <div className="min-h-screen bg-white text-stone-950">
      <Header page={page} go={go} cartCount={cartCount} />

      {page === "home" && <HomePage go={go} add={addToCart} />}
      {page === "shop" && (
        <ShopPage go={go} add={addToCart} initialCategory={selectedCategory} />
      )}
      {page === "product" && (
        <ProductPage product={selectedProduct} go={go} add={addToCart} />
      )}
      {page === "cart" && (
        <CartPage
          cart={cart}
          updateQuantity={updateQuantity}
          removeFromCart={removeFromCart}
          go={go}
        />
      )}
      {page === "checkout" && (
        <CheckoutPage
          cart={cart}
          go={go}
          product={selectedProduct}
          clearCart={clearCart}
        />
      )}
      {page === "success" && <SuccessPage go={go} />}
      {page === "about" && <AboutPage go={go} />}
      {page === "contact" && <ContactPage go={go} />}
      {page === "track" && <TrackOrderPage go={go} />}

      <Footer go={go} />

      {/* Floating Add to Cart Toast Notification */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-50 flex items-center gap-3 rounded-2xl bg-stone-950 px-5 py-3.5 text-white shadow-2xl transition-all duration-300 animate-slide-up border border-stone-800 max-w-sm"
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold">
            ✓
          </div>
          <p className="flex-1 text-sm font-medium truncate">{toastMessage}</p>
          <button
            onClick={() => go("cart")}
            className="shrink-0 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-600"
          >
            View Cart
          </button>
        </aside>
      )}

      {/* Floating WhatsApp button */}
      <a
        aria-label="Chat on WhatsApp"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-xl transition-all duration-200 hover:scale-110 hover:shadow-2xl"
      >
        <Icon name="whatsapp" size={27} />
      </a>
    </div>
  );
}
