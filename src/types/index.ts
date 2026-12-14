export type Page =
  | "home"
  | "shop"
  | "product"
  | "cart"
  | "checkout"
  | "success"
  | "about"
  | "contact"
  | "track"
  | "admin";

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  old: number;
  image: string;
  images?: string[];
  rating: number;
  badge: string;
  stock?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  size?: string;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export interface OrderItem {
  name: string;
  price: number;
  quantity: number;
  size?: string;
  image?: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  email?: string;
  province?: string;
  city: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
  trackingNumber?: string;
  courierName?: string;
}
