import type { Order, OrderStatus, Product } from "@/types";
import { products as defaultProducts } from "@/data";



export interface ContactMessage {
  id: string;
  name: string;
  mobile: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const CONTACT_MESSAGES_KEY = "varya_contact_messages";
const ORDERS_KEY = "varya_orders";
const PRODUCTS_KEY = "varya_products";

// ─── Initial Seed Orders (Shopify Style) ───
const initialOrders: Order[] = [
  {
    id: "ORD-10245",
    customerName: "Sana Ahmed",
    customerPhone: "0300 1234567",
    email: "sana.ahmed@gmail.com",
    province: "Punjab",
    city: "Lahore",
    address: "House 42-B, Sector C, DHA Phase 5",
    notes: "Please call before delivery",
    items: [
      {
        name: "Cloud Runner Sneakers",
        price: 3499,
        quantity: 1,
        size: "42",
      },
    ],
    subtotal: 3499,
    deliveryCharge: 250,
    total: 3749,
    paymentMethod: "Standard",
    status: "Pending",
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    trackingNumber: "TCS-90218491",
    courierName: "TCS Express",
  },
  {
    id: "ORD-10244",
    customerName: "Ali Raza",
    customerPhone: "0321 9876543",
    email: "ali.raza@yahoo.com",
    province: "Sindh",
    city: "Karachi",
    address: "Apartment 402, Al-Noor Heights, Clifton Block 2",
    items: [
      {
        name: "Obsidian Classic Watch",
        price: 2499,
        quantity: 1,
      },
    ],
    subtotal: 2499,
    deliveryCharge: 250,
    total: 2749,
    paymentMethod: "Standard",
    status: "Confirmed",
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    trackingNumber: "TRAX-442190",
    courierName: "Trax Logistics",
  },
  {
    id: "ORD-10243",
    customerName: "Mehwish Khan",
    customerPhone: "0333 4567890",
    email: "mehwish.khan@outlook.com",
    province: "Islamabad Capital",
    city: "Islamabad",
    address: "Street 14, Sector F-7/2",
    items: [
      {
        name: "Heritage Leather Slippers",
        price: 1799,
        quantity: 1,
      },
    ],
    subtotal: 1799,
    deliveryCharge: 250,
    total: 2049,
    paymentMethod: "Standard",
    status: "Shipped",
    createdAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
    trackingNumber: "LEO-7782194",
    courierName: "Leopards Courier",
  },
  {
    id: "ORD-10242",
    customerName: "Hira Noor",
    customerPhone: "0345 5551234",
    email: "hira.noor@gmail.com",
    province: "Punjab",
    city: "Rawalpindi",
    address: "House 12, Bahria Town Phase 4",
    items: [
      {
        name: "Velvet Matte Lip Color",
        price: 899,
        quantity: 1,
      },
    ],
    subtotal: 899,
    deliveryCharge: 250,
    total: 1149,
    paymentMethod: "Standard",
    status: "Delivered",
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    trackingNumber: "TCS-6612093",
    courierName: "TCS Express",
  },
];

export const API_BASE = "http://localhost:5000/api";

// ─── Orders DB Methods ───
export function getOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
      return initialOrders;
    }
    return JSON.parse(raw);
  } catch {
    return initialOrders;
  }
}

export async function syncOrdersFromBackend(): Promise<Order[]> {
  try {
    const res = await fetch(`${API_BASE}/orders`);
    if (res.ok) {
      const orders = await res.json();
      if (Array.isArray(orders) && orders.length > 0) {
        // Merge MySQL orders with local
        const local = getOrders();
        const map = new Map<string, Order>();
        orders.forEach((o: Order) => map.set(o.id, o));
        local.forEach((o: Order) => {
          if (!map.has(o.id)) map.set(o.id, o);
        });
        const merged = Array.from(map.values());
        localStorage.setItem(ORDERS_KEY, JSON.stringify(merged));
        window.dispatchEvent(new CustomEvent("varya:orderupdated"));
        return merged;
      }
    }
  } catch (err) {
    console.debug("Backend MySQL orders sync failed or offline:", err);
  }
  return getOrders();
}

export async function saveOrder(
  data: Omit<Order, "id" | "createdAt" | "status">
): Promise<Order> {
  let createdId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

  // 1. Save directly to MySQL Backend API
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.orderId) {
        createdId = json.orderId;
        console.log(`✅ Order saved to MySQL Database: ${createdId}`);
      }
    } else {
      const errorText = await res.text();
      console.warn("Backend API error response:", errorText);
    }
  } catch (err) {
    console.warn("Backend MySQL API unavailable, saved to local cache:", err);
  }

  // 2. Save in browser localStorage for offline/immediate display
  const existing = getOrders();
  const newOrder: Order = {
    ...data,
    id: createdId,
    status: "Pending",
    createdAt: new Date().toISOString(),
  };

  const updated = [newOrder, ...existing.filter((o) => o.id !== createdId)];
  localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("varya:neworder"));
  return newOrder;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  courierName?: string,
  trackingNumber?: string
): Promise<Order | null> {
  // Sync with MySQL Backend
  try {
    await fetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: newStatus,
        courierName,
        trackingNumber,
      }),
    });
  } catch (err) {
    console.warn("Backend update status error:", err);
  }

  const orders = getOrders();
  let updatedOrder: Order | null = null;

  const updated = orders.map((o) => {
    if (o.id === orderId) {
      updatedOrder = {
        ...o,
        status: newStatus,
        ...(courierName ? { courierName } : {}),
        ...(trackingNumber ? { trackingNumber } : {}),
      };
      return updatedOrder;
    }
    return o;
  });

  localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("varya:orderupdated"));
  return updatedOrder;
}

export async function deleteOrder(orderId: string): Promise<void> {
  // Delete from MySQL Backend
  try {
    await fetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}`, {
      method: "DELETE",
    });
  } catch (err) {
    console.warn("Backend delete order error:", err);
  }

  const orders = getOrders().filter((o) => o.id !== orderId);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  window.dispatchEvent(new CustomEvent("varya:orderupdated"));
}

export function getOrderById(query: string): Order | undefined {
  const clean = query.trim().toUpperCase().replace("#", "");
  const orders = getOrders();
  return orders.find(
    (o) =>
      o.id.toUpperCase() === clean ||
      o.id.toUpperCase().replace("#", "") === clean ||
      o.customerPhone.replace(/\D/g, "") === clean.replace(/\D/g, "")
  );
}

// ─── Products & Inventory DB ───
export function getStoreProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      const seeded = defaultProducts.map((p, idx) => ({
        ...p,
        stock: [24, 18, 8, 45, 16, 20, 14, 22, 10, 19, 15][idx] || 20,
      }));
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed: Product[] = JSON.parse(raw);
    const parsedMap = new Map(parsed.map((p) => [p.id, p]));
    let hasChanges = false;

    for (const def of defaultProducts) {
      if (!parsedMap.has(def.id)) {
        parsed.push({ ...def, stock: 20 });
        hasChanges = true;
      } else {
        const existing = parsedMap.get(def.id)!;
        if (
          existing.image !== def.image ||
          JSON.stringify(existing.images) !== JSON.stringify(def.images)
        ) {
          existing.image = def.image;
          existing.images = def.images;
          existing.name = def.name;
          hasChanges = true;
        }
      }
    }

    if (hasChanges) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return defaultProducts;
  }
}

export function saveProduct(product: Product): void {
  const existing = getStoreProducts();
  const idx = existing.findIndex((p) => p.id === product.id);
  let updated: Product[];
  if (idx >= 0) {
    updated = existing.map((p) => (p.id === product.id ? product : p));
  } else {
    updated = [product, ...existing];
  }
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("varya:productsupdated"));
}

export function updateStock(productId: number, stock: number): void {
  const products = getStoreProducts().map((p) =>
    p.id === productId ? { ...p, stock: Math.max(0, stock) } : p
  );
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  window.dispatchEvent(new CustomEvent("varya:productsupdated"));
}

export function deleteProduct(productId: number): void {
  const products = getStoreProducts().filter((p) => p.id !== productId);
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  window.dispatchEvent(new CustomEvent("varya:productsupdated"));
}

// ─── Contact Messages DB ───
export async function syncMessagesFromBackend(): Promise<ContactMessage[]> {
  try {
    const res = await fetch(`${API_BASE}/messages`);
    if (res.ok) {
      const msgs = await res.json();
      if (Array.isArray(msgs)) {
        localStorage.setItem(CONTACT_MESSAGES_KEY, JSON.stringify(msgs));
        return msgs;
      }
    }
  } catch (err) {
    console.debug("Backend MySQL messages sync failed or offline:", err);
  }
  return getContactMessages();
}

export async function saveContactMessage(
  data: Omit<ContactMessage, "id" | "timestamp" | "read">
): Promise<ContactMessage> {
  let createdId = `MSG-${Date.now()}`;

  // Sync to MySQL
  try {
    const res = await fetch(`${API_BASE}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.id) createdId = json.id;
    }
  } catch (err) {
    console.warn("Backend messages API offline:", err);
  }

  const existing = getContactMessages();
  const newMessage: ContactMessage = {
    ...data,
    id: createdId,
    timestamp: new Date().toISOString(),
    read: false,
  };
  const updated = [newMessage, ...existing];
  localStorage.setItem(CONTACT_MESSAGES_KEY, JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("varya:newmessage"));
  return newMessage;
}

export function getContactMessages(): ContactMessage[] {
  try {
    const raw = localStorage.getItem(CONTACT_MESSAGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function markMessageRead(id: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/messages/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    });
  } catch (err) {
    console.warn("Backend mark read error:", err);
  }

  const messages = getContactMessages();
  const updated = messages.map((m) => (m.id === id ? { ...m, read: true } : m));
  localStorage.setItem(CONTACT_MESSAGES_KEY, JSON.stringify(updated));
}

export async function deleteMessage(id: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/messages/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch (err) {
    console.warn("Backend delete message error:", err);
  }

  const messages = getContactMessages().filter((m) => m.id !== id);
  localStorage.setItem(CONTACT_MESSAGES_KEY, JSON.stringify(messages));
}

export function getUnreadCount(): number {
  return getContactMessages().filter((m) => !m.read).length;
}
