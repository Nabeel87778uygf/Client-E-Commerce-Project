import type { Product } from "@/types";

// ─── Local Watch Images (8) ───
import watch1 from "@/images/watches/image.png";
import watch2 from "@/images/watches/image copy.png";
import watch3 from "@/images/watches/image copy 2.png";
import watch4 from "@/images/watches/image copy 3.png";
import watch5 from "@/images/watches/image copy 4.png";
import watch6 from "@/images/watches/image copy 5.png";
import watch7 from "@/images/watches/image copy 6.png";
import watch8 from "@/images/watches/image copy 7.png";

// Additional gallery angles for image.png (Obsidian Classic Watch)
import watchGallery1 from "@/images/watches/watch image 01.jpg";
import watchGallery2 from "@/images/watches/watch image 02.jpg";
import watchGallery3 from "@/images/watches/watch image 03.jpg";

export const watchImages = [
  watch1,
  watch2,
  watch3,
  watch4,
  watch5,
  watch6,
  watch7,
  watch8,
];

// ─── Local Slippers Images (9) ───
import slipper1 from "@/images/slippers/image.png";
import slipper2 from "@/images/slippers/image copy.png";
import slipper3 from "@/images/slippers/image copy 2.png";
import slipper4 from "@/images/slippers/image copy 3.png";
import slipper5 from "@/images/slippers/image copy 4.png";
import slipper6 from "@/images/slippers/image copy 5.png";
import slipper7 from "@/images/slippers/image copy 6.png";
import slipper8 from "@/images/slippers/image copy 7.png";
import slipper9 from "@/images/slippers/image copy 8.png";

export const slipperImages = [
  slipper1,
  slipper2,
  slipper3,
  slipper4,
  slipper5,
  slipper6,
  slipper7,
  slipper8,
  slipper9,
];

// ─── Local Thrift Shoes Images (9) ───
import shoe1 from "@/images/Thrift Shoes/image.png";
import shoe2 from "@/images/Thrift Shoes/image copy.png";
import shoe3 from "@/images/Thrift Shoes/image copy 2.png";
import shoe4 from "@/images/Thrift Shoes/image copy 3.png";
import shoe5 from "@/images/Thrift Shoes/image copy 4.png";
import shoe6 from "@/images/Thrift Shoes/image copy 5.png";
import shoe7 from "@/images/Thrift Shoes/image copy 6.png";
import shoe8 from "@/images/Thrift Shoes/image copy 7.png";
import shoe9 from "@/images/Thrift Shoes/image copy 8.png";

export const thriftShoeImages = [
  shoe1,
  shoe2,
  shoe3,
  shoe4,
  shoe5,
  shoe6,
  shoe7,
  shoe8,
  shoe9,
];

// ─── Local Makeup Images (5) ───
import makeup1 from "@/images/makeup/image.png";
import makeup2 from "@/images/makeup/image copy.png";
import makeup3 from "@/images/makeup/image copy 2.png";
import makeup4 from "@/images/makeup/image copy 3.png";
import makeup5 from "@/images/makeup/image copy 4.png";

export const makeupImages = [
  makeup1,
  makeup2,
  makeup3,
  makeup4,
  makeup5,
];

export const images = {
  watch: watch1,
  lifestyle: shoe1,
  slippers: slipper1,
  sneakers: shoe1,
  makeup: makeup1,
};

export const products: Product[] = [
  // ─── Watches Collection (8) ───
  {
    id: 1,
    name: "Obsidian Classic Watch",
    category: "Watches",
    price: 2499,
    old: 3299,
    image: watch1,
    images: [watch1, watchGallery1, watchGallery2, watchGallery3],
    rating: 4.9,
    badge: "Bestseller",
  },
  {
    id: 11,
    name: "Royal Chronograph Black",
    category: "Watches",
    price: 3199,
    old: 4199,
    image: watch2,
    rating: 4.9,
    badge: "Premium",
  },
  {
    id: 12,
    name: "Minimalist Silver Mesh Watch",
    category: "Watches",
    price: 2799,
    old: 3499,
    image: watch3,
    rating: 4.8,
    badge: "Trending",
  },
  {
    id: 13,
    name: "Vintage Heritage Leather Watch",
    category: "Watches",
    price: 2299,
    old: 2999,
    image: watch4,
    rating: 4.8,
    badge: "Popular",
  },
  {
    id: 14,
    name: "Executive Sapphire Steel Watch",
    category: "Watches",
    price: 3499,
    old: 4499,
    image: watch5,
    rating: 5.0,
    badge: "Luxury",
  },
  {
    id: 15,
    name: "Aero Sport Tachymeter Watch",
    category: "Watches",
    price: 2899,
    old: 3799,
    image: watch6,
    rating: 4.7,
    badge: "Sport",
  },
  {
    id: 16,
    name: "Rose Gold Elegance Watch",
    category: "Watches",
    price: 2999,
    old: 3899,
    image: watch7,
    rating: 4.9,
    badge: "Special Edition",
  },
  {
    id: 17,
    name: "Midnight Matte Stealth Watch",
    category: "Watches",
    price: 3299,
    old: 4299,
    image: watch8,
    rating: 4.9,
    badge: "New Arrival",
  },

  // ─── Slippers Collection (9) ───
  {
    id: 2,
    name: "Heritage Leather Comfort Slippers",
    category: "Slippers",
    price: 1799,
    old: 2199,
    image: slipper1,
    rating: 4.8,
    badge: "18% OFF",
  },
  {
    id: 21,
    name: "Handcrafted Peshawari Chappal",
    category: "Slippers",
    price: 2499,
    old: 3199,
    image: slipper2,
    rating: 4.9,
    badge: "Traditional",
  },
  {
    id: 22,
    name: "Khyber Double Sole Leather Chappal",
    category: "Slippers",
    price: 2699,
    old: 3499,
    image: slipper3,
    rating: 4.9,
    badge: "Premium",
  },
  {
    id: 23,
    name: "Urban Slide Casual Slip-ons",
    category: "Slippers",
    price: 1499,
    old: 1899,
    image: slipper4,
    rating: 4.7,
    badge: "Trending",
  },
  {
    id: 24,
    name: "Classic Zardari Cut Chappal",
    category: "Slippers",
    price: 2799,
    old: 3599,
    image: slipper5,
    rating: 5.0,
    badge: "Bestseller",
  },
  {
    id: 25,
    name: "Everyday Cloud Soft Slides",
    category: "Slippers",
    price: 1299,
    old: 1699,
    image: slipper6,
    rating: 4.8,
    badge: "Comfort",
  },
  {
    id: 26,
    name: "Tan Leather Strap Sandals",
    category: "Slippers",
    price: 1899,
    old: 2399,
    image: slipper7,
    rating: 4.8,
    badge: "Popular",
  },
  {
    id: 27,
    name: "Velvet Cushioned Indoor Mules",
    category: "Slippers",
    price: 1999,
    old: 2499,
    image: slipper8,
    rating: 4.7,
    badge: "New",
  },
  {
    id: 28,
    name: "Quetta Style Grip Chappal",
    category: "Slippers",
    price: 2599,
    old: 3299,
    image: slipper9,
    rating: 4.9,
    badge: "Durable",
  },

  // ─── Thrift Shoes Collection (9) ───
  {
    id: 3,
    name: "Cloud Runner Retro Sneakers",
    category: "Thrift Shoes",
    price: 3499,
    old: 4499,
    image: shoe1,
    rating: 4.7,
    badge: "22% OFF",
  },
  {
    id: 31,
    name: "Vintage Court White Lows",
    category: "Thrift Shoes",
    price: 2999,
    old: 3899,
    image: shoe2,
    rating: 4.9,
    badge: "Bestseller",
  },
  {
    id: 32,
    name: "Trail Air Athletic Runners",
    category: "Thrift Shoes",
    price: 3299,
    old: 4199,
    image: shoe3,
    rating: 4.8,
    badge: "Condition 9/10",
  },
  {
    id: 33,
    name: "Classic Suede Street Kicks",
    category: "Thrift Shoes",
    price: 3199,
    old: 4099,
    image: shoe4,
    rating: 4.8,
    badge: "Trending",
  },
  {
    id: 34,
    name: "High-Top Vintage Basketball Shoes",
    category: "Thrift Shoes",
    price: 3799,
    old: 4899,
    image: shoe5,
    rating: 5.0,
    badge: "Rare Find",
  },
  {
    id: 35,
    name: "Urban Drift Skater Shoes",
    category: "Thrift Shoes",
    price: 2699,
    old: 3399,
    image: shoe6,
    rating: 4.7,
    badge: "Streetwear",
  },
  {
    id: 36,
    name: "Heritage 90s Distance Trainers",
    category: "Thrift Shoes",
    price: 3399,
    old: 4299,
    image: shoe7,
    rating: 4.8,
    badge: "Comfort Fit",
  },
  {
    id: 37,
    name: "Canvas Low Minimalist Sneakers",
    category: "Thrift Shoes",
    price: 2299,
    old: 2899,
    image: shoe8,
    rating: 4.8,
    badge: "Everyday",
  },
  {
    id: 38,
    name: "Chunky Boost Lifestyle Sneakers",
    category: "Thrift Shoes",
    price: 3699,
    old: 4699,
    image: shoe9,
    rating: 4.9,
    badge: "Popular",
  },

  // ─── Makeup Collection (4) ───
  {
    id: 4,
    name: "Velvet Matte Lip Color Palette",
    category: "Makeup",
    price: 899,
    old: 1199,
    image: makeup1,
    rating: 4.9,
    badge: "25% OFF",
  },
  {
    id: 41,
    name: "Luminous Silk Glow Foundation",
    category: "Makeup",
    price: 1299,
    old: 1699,
    image: makeup2,
    rating: 4.9,
    badge: "Trending",
  },
  {
    id: 42,
    name: "Precision Waterproof Kohl & Liner",
    category: "Makeup",
    price: 699,
    old: 999,
    image: makeup3,
    rating: 4.8,
    badge: "Bestseller",
  },
  {
    id: 43,
    name: "Rose Blossom Blush & Glow Kit",
    category: "Makeup",
    price: 1199,
    old: 1599,
    image: makeup4,
    rating: 4.9,
    badge: "Top Rated",
  },
  {
    id: 44,
    name: "Luxury Eyeshadow & Highlighter Palette",
    category: "Makeup",
    price: 1499,
    old: 1999,
    image: makeup5,
    rating: 4.9,
    badge: "New Arrival",
  },
];

export const categories = [
  {
    name: "Watches",
    copy: "Classic & modern timepieces",
    image: watch1,
  },
  {
    name: "Slippers",
    copy: "Comfort for every step",
    image: slipper1,
  },
  {
    name: "Thrift Shoes",
    copy: "Unique shoes, better prices",
    image: shoe1,
  },
  {
    name: "Makeup",
    copy: "Beauty essentials you'll love",
    image: makeup1,
  },
];

export const testimonials = [
  {
    name: "Sana Ahmed",
    city: "Lahore",
    quote:
      "The lipstick shade was exactly like the photo and arrived beautifully packed. The WhatsApp team was so helpful.",
    item: "Velvet Matte Lip Color",
  },
  {
    name: "Hamza Ali",
    city: "Karachi",
    quote:
      "The watch feels premium and looks far more expensive than it is. Delivery took only three days.",
    item: "Obsidian Classic Watch",
  },
  {
    name: "Mehwish Khan",
    city: "Islamabad",
    quote:
      "I was unsure about thrift shoes online, but the condition and sizing were described perfectly.",
    item: "Cloud Runner Sneakers",
  },
];

export const WHATSAPP_NUMBER = "923325321562";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;
export const STORE_EMAIL = "nabeelahmad.orkz@gmail.com";
export const STORE_PHONE = "+92 332 5321562";
export const BUSINESS_HOURS = "Monday–Monday, 24/7";
export const STORE_NAME = "APNA BAZAAR";
export const STORE_LOGO = "/logo.png";
export const DELIVERY_CHARGE = 250;
export const FREE_DELIVERY_THRESHOLD = 5000;
