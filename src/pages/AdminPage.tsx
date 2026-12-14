import { useState, useEffect } from "react";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import type { Page, Order, OrderStatus, Product } from "@/types";
import {
  getOrders,
  syncOrdersFromBackend,
  updateOrderStatus,
  deleteOrder,
  getStoreProducts,
  saveProduct,
  updateStock,
  deleteProduct,
  getContactMessages,
  syncMessagesFromBackend,
  markMessageRead,
  deleteMessage,
  getUnreadCount,
  type ContactMessage,
} from "@/lib/db";
import {
  STORE_EMAIL,
  STORE_NAME,
  STORE_LOGO,
  watchImages,
  slipperImages,
  thriftShoeImages,
  makeupImages,
} from "@/data";

interface AdminPageProps {
  go: (p: Page) => void;
}

type AdminTab = "dashboard" | "orders" | "inventory" | "customers" | "messages";

const statusColors: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Confirmed: "bg-purple-100 text-purple-800 border-purple-200",
  Processing: "bg-sky-100 text-sky-800 border-sky-200",
  Shipped: "bg-blue-100 text-blue-800 border-blue-200",
  "Out for Delivery": "bg-indigo-100 text-indigo-800 border-indigo-200",
  Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function AdminPage({ go }: AdminPageProps) {
  // ─── Authentication Gate (Restricts Customers) ───
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem("varya_admin_auth") === "true";
  });
  const [authMode, setAuthMode] = useState<"login" | "create">("login");
  const [loginPassword, setLoginPassword] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Change Password Modal inside dashboard
  const [isChangePwOpen, setIsChangePwOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [pwSuccessMsg, setPwSuccessMsg] = useState("");

  const getMasterPassword = () => {
    return localStorage.getItem("varya_admin_password") || "admin123";
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPassword.trim() === getMasterPassword()) {
      sessionStorage.setItem("varya_admin_auth", "true");
      setIsAuthenticated(true);
      setLoginError("");
      setLoginPassword("");
    } else {
      setLoginError("Ghalat password! Agar aap apna naya password rakhna chahte hain to neeche 'Set My Password' dabayein.");
    }
  };

  const handleSetOwnPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createPassword.trim()) {
      setLoginError("Password khali nahi ho sakta.");
      return;
    }
    if (createPassword.trim().length < 4) {
      setLoginError("Password kam az kam 4 characters ka hona chahiye.");
      return;
    }
    if (createPassword !== confirmPassword) {
      setLoginError("Dono passwords match nahi kar rahe.");
      return;
    }

    // Save user's own password
    localStorage.setItem("varya_admin_password", createPassword.trim());
    sessionStorage.setItem("varya_admin_auth", "true");
    setIsAuthenticated(true);
    setLoginError("");
    setCreatePassword("");
    setConfirmPassword("");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("varya_admin_auth");
    setIsAuthenticated(false);
    go("home");
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim() || newPassword.length < 4) {
      alert("Password kam az kam 4 characters ka hona chahiye.");
      return;
    }
    localStorage.setItem("varya_admin_password", newPassword.trim());
    setPwSuccessMsg("Password kamyabi se tabdeel ho gaya!");
    setTimeout(() => {
      setIsChangePwOpen(false);
      setPwSuccessMsg("");
      setNewPassword("");
    }, 1500);
  };

  // ─── Dashboard State ───
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [unread, setUnread] = useState(0);

  // Filters & Search
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Add Product Modal
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Watches");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdStock, setNewProdStock] = useState("");
  const [newProdImage, setNewProdImage] = useState("");

  const refreshAll = async () => {
    setOrders(getOrders());
    setProducts(getStoreProducts());
    const msgs = getContactMessages();
    setMessages(msgs);
    setUnread(getUnreadCount());

    try {
      const liveOrders = await syncOrdersFromBackend();
      if (liveOrders && liveOrders.length > 0) {
        setOrders(liveOrders);
      }
      const liveMsgs = await syncMessagesFromBackend();
      if (liveMsgs && liveMsgs.length > 0) {
        setMessages(liveMsgs);
        setUnread(liveMsgs.filter((m) => !m.read).length);
      }
    } catch (err) {
      console.debug("Admin sync error:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll();
    }
  }, [tab, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleStorage = () => refreshAll();
    window.addEventListener("storage", handleStorage);
    window.addEventListener("varya:neworder", handleStorage);
    window.addEventListener("varya:orderupdated", handleStorage);
    window.addEventListener("varya:newmessage", handleStorage);
    window.addEventListener("varya:productsupdated", handleStorage);

    const interval = setInterval(refreshAll, 3000);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("varya:neworder", handleStorage);
      window.removeEventListener("varya:orderupdated", handleStorage);
      window.removeEventListener("varya:newmessage", handleStorage);
      window.removeEventListener("varya:productsupdated", handleStorage);
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  // Order Actions
  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status);
    refreshAll();
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (confirm(`Are you sure you want to delete order #${orderId}?`)) {
      await deleteOrder(orderId);
      refreshAll();
      if (selectedOrder?.id === orderId) setSelectedOrder(null);
    }
  };

  // WhatsApp Order notification generator
  const getWhatsAppOrderLink = (o: Order) => {
    const cleanPhone = o.customerPhone.replace(/^0/, "92").replace(/\D/g, "");
    let text = "";
    if (o.status === "Confirmed") {
      text = `Assalam-o-Alaikum ${o.customerName}, aapka ${STORE_NAME} order #${o.id} confirm ho chuka hai! Jald dispatch kar diya jayega. Shukriya!`;
    } else if (o.status === "Shipped" || o.status === "Out for Delivery") {
      text = `Assalam-o-Alaikum ${o.customerName}, aapka ${STORE_NAME} order #${o.id} dispatch ho chuka hai! Courier: ${o.courierName || "TCS Express"}. Total Amount: Rs. ${o.total.toLocaleString()}`;
    } else if (o.status === "Delivered") {
      text = `Assalam-o-Alaikum ${o.customerName}, umeed hai aapko order #${o.id} pasand aaya hoga! ${STORE_NAME} se shopping ka shukriya.`;
    } else {
      text = `Assalam-o-Alaikum ${o.customerName}, aapke ${STORE_NAME} order #${o.id} ke silsilay mein rabta kar rahe hain.`;
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  // Product Add Action
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice) return;

    const newProd: Product = {
      id: Date.now(),
      name: newProdName.trim(),
      category: newProdCategory,
      price: Number(newProdPrice),
      old: Math.round(Number(newProdPrice) * 1.25),
      image:
        newProdImage.trim() ||
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      rating: 5.0,
      badge: "NEW",
      stock: Number(newProdStock) || 15,
    };

    saveProduct(newProd);
    refreshAll();
    setIsAddProductOpen(false);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdStock("");
    setNewProdImage("");
  };

  // ══════════════════════════════════════════════════════════════════════════
  // IF NOT AUTHENTICATED: DISPLAY SECURE LOGIN PORTAL (CUSTOMERS CANNOT ENTER)
  // ══════════════════════════════════════════════════════════════════════════
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-stone-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 sm:p-10 shadow-2xl border border-stone-800">
          <div className="text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-900 text-emerald-400 shadow-md">
              <Icon name="shield" size={32} />
            </div>
            <span className="mt-4 inline-block text-[10px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              Restricted Area · Owner Only
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-stone-900">
              {STORE_NAME} Admin Portal
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Yeh page sirf store owner ke liye hai.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1 border border-stone-200">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setLoginError("");
              }}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${
                authMode === "login"
                  ? "bg-white text-stone-900 shadow-xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              Enter Password
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("create");
                setLoginError("");
              }}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${
                authMode === "create"
                  ? "bg-white text-emerald-800 shadow-xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              Set My Own Password ✍️
            </button>
          </div>

          {authMode === "create" ? (
            /* ─── Mode 1: Set Own Password ─── */
            <form onSubmit={handleSetOwnPassword} className="mt-5 space-y-4">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 leading-relaxed">
                Yahan aap apna manpasand password enter karein. Yeh password save ho jayega aur dashboard foran open ho jayega.
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  New Password *
                </label>
                <input
                  required
                  type="text"
                  value={createPassword}
                  onChange={(e) => setCreatePassword(e.target.value)}
                  placeholder="Apna naya password likhein"
                  autoFocus
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Confirm Password *
                </label>
                <input
                  required
                  type="text"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Dobara wahi password likhein"
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>

              {loginError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
                  {loginError}
                </div>
              )}

              <Button type="submit" variant="green" className="w-full min-h-12 text-sm font-bold">
                Save Password & Open Dashboard
              </Button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => go("home")}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-900 transition flex items-center justify-center gap-1.5 mx-auto"
                >
                  <Icon name="arrow" size={13} className="rotate-180" />
                  Return to Store
                </button>
              </div>
            </form>
          ) : (
            /* ─── Mode 2: Normal Login ─── */
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  readOnly
                  value={STORE_EMAIL}
                  className="w-full rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-xs font-mono text-stone-600 outline-none cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Secret Password / PIN *
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your admin password"
                    autoFocus
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 pr-10 text-sm font-medium outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-xs text-stone-400 hover:text-stone-700 font-semibold"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-700">
                  {loginError}
                </div>
              )}

              <Button type="submit" variant="dark" className="w-full min-h-12 text-sm font-bold">
                Login to Admin Dashboard
              </Button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => go("home")}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-900 transition flex items-center justify-center gap-1.5 mx-auto"
                >
                  <Icon name="arrow" size={13} className="rotate-180" />
                  Return to Store (Customers)
                </button>
              </div>

              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("create");
                    setLoginError("");
                  }}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Apna naya password set karna hai? Yahan click karein
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    );
  }

  // Calculated Stats (Shopify style)
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === "Pending").length;
  const deliveredOrdersCount = orders.filter((o) => o.status === "Delivered").length;
  const lowStockCount = products.filter((p) => (p.stock || 0) < 10).length;

  // Filtered Orders
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === "All" || o.status === statusFilter;
    const q = orderSearch.toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q) ||
      o.city.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Unique Customers Aggregation
  const customersMap = new Map<string, { name: string; phone: string; city: string; count: number; spent: number }>();
  orders.forEach((o) => {
    const key = o.customerPhone.replace(/\D/g, "");
    if (!customersMap.has(key)) {
      customersMap.set(key, {
        name: o.customerName,
        phone: o.customerPhone,
        city: o.city,
        count: 1,
        spent: o.status !== "Cancelled" ? o.total : 0,
      });
    } else {
      const existing = customersMap.get(key)!;
      existing.count += 1;
      if (o.status !== "Cancelled") existing.spent += o.total;
    }
  });
  const customerList = Array.from(customersMap.values());

  return (
    <main className="min-h-screen bg-stone-100 text-stone-900 pb-16">
      {/* ─── Top Navbar ─── */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src={STORE_LOGO}
              alt={STORE_NAME}
              className="h-12 w-auto object-contain bg-white rounded-xl p-1.5 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-stone-900 tracking-tight">
                  {STORE_NAME} Admin
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  AUTHENTICATED
                </span>
              </div>
              <p className="text-[11px] text-stone-500">{STORE_EMAIL}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setIsChangePwOpen(true)}
              className="text-xs font-semibold text-stone-600 hover:text-stone-900 border border-stone-200 rounded-full px-3 py-1.5 transition"
            >
              Change Password
            </button>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="text-xs font-bold text-rose-700 hover:bg-rose-50 border-rose-200"
            >
              Logout
            </Button>
            <Button
              variant="light"
              onClick={() => go("home")}
              className="text-xs font-bold"
            >
              <Icon name="arrow" size={14} className="rotate-180" />
              View Store
            </Button>
          </div>
        </div>

        {/* ─── Navigation Tabs ─── */}
        <div className="mx-auto flex max-w-7xl overflow-x-auto px-4 sm:px-6 border-t border-stone-100 scrollbar-none">
          <nav className="flex space-x-1 py-2">
            {[
              { id: "dashboard", label: "Dashboard", icon: "chart" },
              { id: "orders", label: `Orders (${orders.length})`, icon: "bag" },
              { id: "inventory", label: `Products & Stock (${products.length})`, icon: "box" },
              { id: "customers", label: `Customers (${customerList.length})`, icon: "user" },
              { id: "messages", label: `Messages`, icon: "mail", count: unread },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as AdminTab)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  tab === t.id
                    ? "bg-stone-950 text-white shadow-xs"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-950"
                }`}
              >
                <Icon name={t.icon as any} size={15} />
                {t.label}
                {t.count && t.count > 0 ? (
                  <span className="size-4.5 rounded-full bg-emerald-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {t.count}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ─── Main Workspace ─── */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">

        {/* ═══════════════════════════════════════════════════════════════
            TAB 1: DASHBOARD
        ═══════════════════════════════════════════════════════════════ */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            {/* Greeting & Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-950">
                  Welcome back, Nabeel
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  Here is what is happening with your store today.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="green" onClick={() => setIsAddProductOpen(true)}>
                  <Icon name="plus" size={16} />
                  Add Product
                </Button>
                <Button onClick={() => setTab("orders")}>
                  Manage Orders
                </Button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                    Total Revenue
                  </span>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                    <Icon name="cash" size={17} />
                  </div>
                </div>
                <strong className="mt-3 block text-2xl font-bold text-stone-950">
                  Rs. {totalRevenue.toLocaleString()}
                </strong>
                <p className="mt-1 text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  ● From {orders.length} total orders
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                    Pending Orders
                  </span>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                    <Icon name="clock" size={17} />
                  </div>
                </div>
                <strong className="mt-3 block text-2xl font-bold text-stone-950">
                  {pendingOrdersCount}
                </strong>
                <p className="mt-1 text-xs text-amber-700 font-semibold">
                  Needs confirmation & packing
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                    Delivered Orders
                  </span>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <Icon name="check" size={17} />
                  </div>
                </div>
                <strong className="mt-3 block text-2xl font-bold text-stone-950">
                  {deliveredOrdersCount}
                </strong>
                <p className="mt-1 text-xs text-blue-700 font-semibold">
                  Completed orders
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
                    Stock Alerts
                  </span>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                    <Icon name="box" size={17} />
                  </div>
                </div>
                <strong className="mt-3 block text-2xl font-bold text-stone-950">
                  {lowStockCount} Items
                </strong>
                <p className="mt-1 text-xs text-rose-700 font-semibold">
                  Low inventory (&lt; 10 units)
                </p>
              </div>
            </div>

            {/* Quick Overview Split */}
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
              {/* Recent Orders Box */}
              <div className="rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden">
                <div className="flex items-center justify-between border-b border-stone-100 p-5">
                  <div>
                    <h2 className="font-display text-lg font-bold">Recent Orders</h2>
                    <p className="text-xs text-stone-500">Live order feeds from checkout</p>
                  </div>
                  <button
                    onClick={() => setTab("orders")}
                    className="text-xs font-bold text-emerald-800 hover:underline"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="divide-y divide-stone-100 overflow-x-auto">
                  {orders.slice(0, 5).map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between p-4 hover:bg-stone-50 text-sm transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl bg-stone-100 font-mono font-bold text-xs text-stone-700">
                          #{o.id.replace("ORD-", "")}
                        </div>
                        <div>
                          <strong className="text-stone-900 block">{o.customerName}</strong>
                          <span className="text-xs text-stone-500">
                            {o.city} · {o.items.length} item(s)
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <strong className="text-stone-900 block">
                          Rs. {o.total.toLocaleString()}
                        </strong>
                        <span
                          className={`inline-block mt-0.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${statusColors[o.status]}`}
                        >
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions & Store Info */}
              <div className="space-y-5">
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
                  <h3 className="font-display font-bold text-base">Quick Operations</h3>
                  <div className="mt-4 space-y-2">
                    <button
                      onClick={() => setTab("orders")}
                      className="w-full flex items-center justify-between rounded-xl bg-stone-50 p-3 text-xs font-semibold text-stone-800 hover:bg-stone-100 transition"
                    >
                      <span className="flex items-center gap-2">
                        <Icon name="truck" size={16} className="text-emerald-700" />
                        Update Order Statuses
                      </span>
                      <span>→</span>
                    </button>
                    <button
                      onClick={() => setIsAddProductOpen(true)}
                      className="w-full flex items-center justify-between rounded-xl bg-stone-50 p-3 text-xs font-semibold text-stone-800 hover:bg-stone-100 transition"
                    >
                      <span className="flex items-center gap-2">
                        <Icon name="box" size={16} className="text-emerald-700" />
                        Add New Inventory
                      </span>
                      <span>→</span>
                    </button>
                    <button
                      onClick={() => setTab("messages")}
                      className="w-full flex items-center justify-between rounded-xl bg-stone-50 p-3 text-xs font-semibold text-stone-800 hover:bg-stone-100 transition"
                    >
                      <span className="flex items-center gap-2">
                        <Icon name="mail" size={16} className="text-emerald-700" />
                        Customer Inquiries ({unread})
                      </span>
                      <span>→</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                    <Icon name="whatsapp" size={18} className="text-emerald-700" />
                    Customer WhatsApp Alerts
                  </div>
                  <p className="mt-2 text-xs text-emerald-800 leading-relaxed">
                    Orders page par green WhatsApp icon dabayein to customer ko order dispatch status aur tracking direct send ho jayegi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 2: ORDERS (Shopify-Style Order Management & Tracking)
        ═══════════════════════════════════════════════════════════════ */}
        {tab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">
                  Order Management
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  Track, update status, and manage dispatch for all orders.
                </p>
              </div>

              {/* Status filter pills */}
              <div className="flex flex-wrap gap-1.5 bg-stone-200/70 p-1.5 rounded-2xl">
                {[
                  "All",
                  "Pending",
                  "Confirmed",
                  "Shipped",
                  "Delivered",
                  "Cancelled",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      statusFilter === s
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Stats Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by Order ID, Customer Name, Phone, or City..."
                  className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                />
                <div className="absolute left-3.5 top-3.5 text-stone-400">
                  <Icon name="search" size={17} />
                </div>
              </div>
              <span className="self-center text-xs font-semibold text-stone-500">
                Showing {filteredOrders.length} of {orders.length} orders
              </span>
            </div>

            {/* Orders Table */}
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Items</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status & Live Tracking</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-stone-400 text-sm">
                          Koi order nahi mila. Search ya filter clear karein.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-stone-50/80 transition">
                          {/* Order ID & Date */}
                          <td className="py-4 px-4 align-top">
                            <span className="font-mono font-bold text-stone-900 block">
                              #{o.id}
                            </span>
                            <span className="text-[11px] text-stone-400">
                              {new Date(o.createdAt).toLocaleDateString("en-PK", {
                                month: "short",
                                day: "numeric",
                              })}{" "}
                              ·{" "}
                              {new Date(o.createdAt).toLocaleTimeString("en-PK", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </td>

                          {/* Customer Details */}
                          <td className="py-4 px-4 align-top">
                            <strong className="text-stone-900 block font-semibold">
                              {o.customerName}
                            </strong>
                            <p className="text-xs text-stone-600 font-mono mt-0.5">
                              {o.customerPhone}
                            </p>
                            <p className="text-[11px] text-stone-400 truncate max-w-[200px]">
                              {o.city} · {o.address}
                            </p>
                          </td>

                          {/* Items Ordered */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-1 text-xs">
                              {o.items.map((it, i) => (
                                <p key={i} className="text-stone-700">
                                  <span className="font-bold">{it.quantity}x</span> {it.name}
                                  {it.size ? ` (${it.size})` : ""}
                                </p>
                              ))}
                            </div>
                          </td>

                          {/* Amount */}
                          <td className="py-4 px-4 align-top">
                            <strong className="text-stone-900 font-bold block">
                              Rs. {o.total.toLocaleString()}
                            </strong>
                            <span className="text-[10px] text-stone-500 uppercase tracking-wide">
                              {o.paymentMethod}
                            </span>
                          </td>

                          {/* Status Dropdown (Instant Live Update) */}
                          <td className="py-4 px-4 align-top">
                            <div className="flex flex-col gap-1.5">
                              <select
                                value={o.status}
                                onChange={(e) =>
                                  handleStatusChange(o.id, e.target.value as OrderStatus)
                                }
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold outline-none transition cursor-pointer shadow-2xs ${statusColors[o.status]}`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>

                              {o.trackingNumber && (
                                <span className="text-[11px] font-mono text-stone-500">
                                  {o.courierName}: {o.trackingNumber}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 align-top text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* WhatsApp Direct Notify */}
                              <a
                                href={getWhatsAppOrderLink(o)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex size-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition"
                                title="Send WhatsApp Update to Customer"
                              >
                                <Icon name="whatsapp" size={16} />
                              </a>

                              {/* View Details Modal */}
                              <button
                                onClick={() => setSelectedOrder(o)}
                                className="flex size-8 items-center justify-center rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200 transition"
                                title="View Complete Order"
                              >
                                <Icon name="search" size={15} />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteOrder(o.id)}
                                className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition"
                                title="Delete Order"
                              >
                                <Icon name="trash" size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 3: PRODUCTS & INVENTORY
        ═══════════════════════════════════════════════════════════════ */}
        {tab === "inventory" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">
                  Products & Inventory
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                  Manage product catalogue, pricing, and live warehouse stock levels.
                </p>
              </div>
              <Button variant="green" onClick={() => setIsAddProductOpen(true)}>
                <Icon name="plus" size={16} />
                Add New Product
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => {
                const stock = p.stock ?? 15;
                const isLow = stock <= 8;
                const isOut = stock === 0;

                return (
                  <div
                    key={p.id}
                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-4 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-stone-100">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2 left-2 rounded-full bg-stone-900/80 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                          {p.category}
                        </span>
                      </div>

                      <div className="mt-3">
                        <h3 className="font-bold text-stone-900 line-clamp-1">{p.name}</h3>
                        <p className="text-sm font-semibold text-emerald-800 mt-0.5">
                          Rs. {p.price.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-stone-100 pt-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-stone-500">Stock Available:</span>
                        <span
                          className={`font-bold px-2 py-0.5 rounded-full ${
                            isOut
                              ? "bg-rose-100 text-rose-800"
                              : isLow
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {isOut ? "OUT OF STOCK" : `${stock} units`}
                        </span>
                      </div>

                      {/* Stock Quick Controller */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateStock(p.id, Math.max(0, stock - 1))}
                            className="flex size-7 items-center justify-center rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200"
                            title="Decrease stock"
                          >
                            <Icon name="minus" size={13} />
                          </button>
                          <span className="w-8 text-center font-mono font-bold text-xs">
                            {stock}
                          </span>
                          <button
                            onClick={() => updateStock(p.id, stock + 1)}
                            className="flex size-7 items-center justify-center rounded-lg bg-stone-100 text-stone-700 hover:bg-stone-200"
                            title="Increase stock"
                          >
                            <Icon name="plus" size={13} />
                          </button>
                        </div>

                        <button
                          onClick={() => {
                            if (confirm(`Delete product "${p.name}"?`)) deleteProduct(p.id);
                          }}
                          className="text-stone-400 hover:text-rose-600 transition"
                          title="Delete Product"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 4: CUSTOMERS
        ═══════════════════════════════════════════════════════════════ */}
        {tab === "customers" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                Customer Directory
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                All unique customers gathered from your store's orders.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Mobile</th>
                      <th className="py-3 px-4">City</th>
                      <th className="py-3 px-4">Orders Placed</th>
                      <th className="py-3 px-4">Total Spent</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {customerList.map((c, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/80 transition">
                        <td className="py-4 px-4 font-semibold text-stone-900 flex items-center gap-3">
                          <div className="flex size-8 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800 text-xs">
                            {c.name[0]?.toUpperCase() || "C"}
                          </div>
                          {c.name}
                        </td>
                        <td className="py-4 px-4 font-mono text-xs text-stone-600">
                          {c.phone}
                        </td>
                        <td className="py-4 px-4 text-stone-600">{c.city}</td>
                        <td className="py-4 px-4 font-bold text-stone-900">
                          {c.count} order(s)
                        </td>
                        <td className="py-4 px-4 font-bold text-emerald-800">
                          Rs. {c.spent.toLocaleString()}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <a
                            href={`https://wa.me/${c.phone.replace(/^0/, "92").replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                          >
                            <Icon name="whatsapp" size={14} />
                            Chat
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════
            TAB 5: MESSAGES
        ═══════════════════════════════════════════════════════════════ */}
        {tab === "messages" && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                Customer Inquiries
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Messages submitted through your website's contact form.
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-stone-400">
                <Icon name="mail" size={40} className="mx-auto" />
                <p className="mt-3 text-sm">Abhi tak koi message receive nahi hua.</p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-5 transition hover:bg-stone-50 ${
                      !m.read ? "bg-emerald-50/40" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800 text-sm">
                          {m.name[0]?.toUpperCase() || "M"}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <strong className="text-sm font-semibold">{m.name}</strong>
                            {!m.read && (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-stone-500 font-mono">{m.mobile}</p>
                          <p className="mt-2 text-sm text-stone-800 leading-relaxed max-w-xl">
                            {m.message}
                          </p>
                          <p className="mt-1 text-[11px] text-stone-400">
                            {new Date(m.timestamp).toLocaleString("en-PK", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-1.5">
                        <a
                          href={`https://wa.me/92${m.mobile.replace(/^0/, "").replace(/\s/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex size-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition"
                          title="Reply on WhatsApp"
                        >
                          <Icon name="whatsapp" size={15} />
                        </a>
                        {!m.read && (
                          <button
                            onClick={() => {
                              markMessageRead(m.id);
                              refreshAll();
                            }}
                            className="flex size-8 items-center justify-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200 transition"
                            title="Mark as read"
                          >
                            <Icon name="check" size={14} />
                          </button>
                        )}
                        <button
                          onClick={() => {
                            deleteMessage(m.id);
                            refreshAll();
                          }}
                          className="flex size-8 items-center justify-center rounded-full bg-rose-50 text-rose-700 hover:bg-rose-100 transition"
                          title="Delete message"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── MODAL: ORDER DETAILS DRAWER ─── */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs uppercase font-bold text-stone-400">Order Details</span>
                <h3 className="font-display text-xl font-bold">#{selectedOrder.id}</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="flex size-8 items-center justify-center rounded-full bg-stone-100 hover:bg-stone-200"
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200 space-y-1.5">
                <p className="font-bold text-stone-900">{selectedOrder.customerName}</p>
                <p className="text-stone-600 font-mono text-xs">{selectedOrder.customerPhone}</p>
                <p className="text-stone-600 text-xs">{selectedOrder.address}, {selectedOrder.city}</p>
                {selectedOrder.notes && (
                  <p className="text-stone-500 italic text-xs pt-1">
                    Notes: "{selectedOrder.notes}"
                  </p>
                )}
              </div>

              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-stone-400 mb-2">
                  Items Ordered
                </h4>
                <div className="divide-y divide-stone-100 rounded-xl border border-stone-200 p-3">
                  {selectedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between py-2 text-xs">
                      <div>
                        <strong className="text-stone-900">{it.name}</strong>
                        <p className="text-stone-500">{it.size ? `Size: ${it.size} · ` : ""}Qty: {it.quantity}</p>
                      </div>
                      <span className="font-semibold text-stone-900">
                        Rs. {(it.price * it.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 font-bold text-stone-900 border-t border-stone-100">
                    <span>Total Amount:</span>
                    <span className="text-emerald-800">Rs. {selectedOrder.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-400 mb-1.5">
                  Update Tracking Status
                </label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) =>
                    handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)
                  }
                  className="w-full rounded-xl border border-stone-300 p-3 font-semibold outline-none focus:border-emerald-700"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="pt-2 flex gap-2">
                <a
                  href={getWhatsAppOrderLink(selectedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="green" className="w-full">
                    <Icon name="whatsapp" size={16} />
                    Notify via WhatsApp
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL: ADD PRODUCT ─── */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <h3 className="font-display text-xl font-bold">Add New Product</h3>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-stone-100 hover:bg-stone-200"
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="mt-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="e.g. Leather Oxford Shoes"
                  className="w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Category
                  </label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white p-3 outline-none focus:border-emerald-700"
                  >
                    <option value="Watches">Watches</option>
                    <option value="Slippers">Slippers</option>
                    <option value="Thrift Shoes">Thrift Shoes</option>
                    <option value="Makeup">Makeup</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Price (Rs.) *
                  </label>
                  <input
                    required
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="2499"
                    className="w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Initial Stock Units
                </label>
                <input
                  type="number"
                  value={newProdStock}
                  onChange={(e) => setNewProdStock(e.target.value)}
                  placeholder="20"
                  className="w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Product Image
                </label>
                <input
                  value={newProdImage}
                  onChange={(e) => setNewProdImage(e.target.value)}
                  placeholder="Image URL or select from photos below..."
                  className="w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700"
                />
                <div className="mt-2.5">
                  <span className="text-[11px] font-semibold text-stone-500 block mb-1.5">
                    Or select a {newProdCategory} photo from your images folder:
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1.5 pt-0.5">
                    {(newProdCategory === "Watches"
                      ? watchImages
                      : newProdCategory === "Slippers"
                        ? slipperImages
                        : newProdCategory === "Thrift Shoes"
                          ? thriftShoeImages
                          : newProdCategory === "Makeup"
                            ? makeupImages
                            : [
                                ...watchImages,
                                ...slipperImages,
                                ...thriftShoeImages,
                                ...makeupImages,
                              ]
                    ).map((img, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => setNewProdImage(img)}
                        className={`size-12 rounded-lg border-2 overflow-hidden shrink-0 transition ${
                          newProdImage === img
                            ? "border-emerald-600 ring-2 ring-emerald-600/30 scale-105"
                            : "border-stone-200 hover:border-stone-400"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${newProdCategory} ${i + 1}`}
                          className="size-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <Button type="submit" variant="green" className="w-full">
                  Save Product
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: CHANGE PASSWORD ─── */}
      {isChangePwOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-display text-lg font-bold">Change Admin Password</h3>
              <button
                onClick={() => setIsChangePwOpen(false)}
                className="flex size-7 items-center justify-center rounded-full bg-stone-100 hover:bg-stone-200"
              >
                <Icon name="close" size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveNewPassword} className="mt-4 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  New Secret Password / PIN *
                </label>
                <input
                  required
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full rounded-xl border border-stone-300 p-3 outline-none focus:border-emerald-700"
                />
              </div>

              {pwSuccessMsg && (
                <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-2 rounded-lg">
                  {pwSuccessMsg}
                </p>
              )}

              <Button type="submit" variant="dark" className="w-full">
                Update Password
              </Button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
