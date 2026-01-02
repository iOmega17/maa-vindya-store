import { LowStockAlert, Order, Product, SalesMetric } from "@/lib/types";

export const products: Product[] = [
  {
    id: "sudha-atta",
    name: "Sudha Sharbati Atta",
    shortDescription: "Stone-ground whole wheat atta with the aroma of freshly milled grains.",
    longDescription:
      "Crafted from select Madhya Pradesh Sharbati wheat, slow-ground on chakki stones to retain bran, fiber, and the nutty sweetness cherished by North Indian households.",
    category: "atta",
    heroCopy: "Soft rotis in 90 seconds",
    badges: ["Stone Ground", "FSSAI Certified", "Farm Traceable"],
    featured: true,
    images: ["/images/atta-pack.png", "/images/atta-texture.png", "/images/atta-rotis.png"],
    nutritionalFacts: [
      { label: "Protein", value: "12g" },
      { label: "Dietary Fiber", value: "11g" },
      { label: "Iron", value: "4.2mg" },
      { label: "Energy", value: "364 kcal" }
    ],
    variants: [
      { id: "atta-1kg", label: "1 kg Pouch", weight: 1, unit: "kg", price: 75, stockStatus: "in-stock" },
      { id: "atta-5kg", label: "5 kg Family Pack", weight: 5, unit: "kg", price: 355, stockStatus: "in-stock" },
      { id: "atta-10kg", label: "10 kg Tiffin", weight: 10, unit: "kg", price: 690, stockStatus: "low" }
    ],
    storageTips: "Store in an airtight steel container. Use within 45 days of opening for peak softness."
  },
  {
    id: "sudha-mustard-oil",
    name: "Sudha Kachi Ghani Mustard Oil",
    shortDescription: "Bold pungency with cold-pressed nutrition, perfect for pickles and tadkas.",
    longDescription:
      "Pressed in small ghani batches below 45°C, the natural allyl isothiocyanate preserves immunity-boosting properties while mustard seeds from Rajasthan lend their amber hue.",
    category: "oil",
    heroCopy: "Smoke point 250°C",
    badges: ["Cold Pressed", "Zero Adulteration"],
    featured: true,
    images: ["/images/oil-bottle.png", "/images/oil-drizzle.png"],
    nutritionalFacts: [
      { label: "Omega-3", value: "10%" },
      { label: "MUFA", value: "60%" },
      { label: "Vitamin E", value: "15mg" }
    ],
    variants: [
      { id: "oil-1l", label: "1 Litre", weight: 1, unit: "l", price: 255, stockStatus: "in-stock" },
      { id: "oil-5l", label: "5 Litre Jar", weight: 5, unit: "l", price: 1200, stockStatus: "in-stock" }
    ],
    storageTips: "Keep away from direct sunlight. Best consumed within 9 months."
  },
  {
    id: "sudha-garam-masala",
    name: "Sudha Royal Garam Masala",
    shortDescription: "12-spice slow-roasted blend for gravies that taste like home.",
    longDescription:
      "Cardamom from Idukki, pepper from Wayanad, and cloves from Zanzibar are roasted in mustard oil vapors before being ground to a fine powder for unmatched aroma.",
    category: "masala",
    heroCopy: "Hand-roasted batches",
    badges: ["No Fillers", "Batch ID Tracked"],
    featured: false,
    images: ["/images/masala-pack.png", "/images/masala-thali.png"],
    nutritionalFacts: [
      { label: "Dietary Fiber", value: "34g" },
      { label: "Sodium", value: "46mg" }
    ],
    variants: [
      { id: "masala-100g", label: "100 g Tin", weight: 0.1, unit: "kg", price: 98, stockStatus: "in-stock" },
      { id: "masala-250g", label: "250 g Value Pack", weight: 0.25, unit: "kg", price: 225, stockStatus: "low" }
    ],
    storageTips: "Store in a cool, dry place. Use a dry spoon to preserve volatile oils."
  }
];

export const salesMetrics: SalesMetric[] = [
  { label: "Today's Revenue", value: "₹2.85L", trend: "up", sublabel: "+14% vs yesterday" },
  { label: "Monthly Revenue", value: "₹32.4L", trend: "up", sublabel: "+8% vs last month" },
  { label: "Pending Orders", value: "42", trend: "steady" },
  { label: "Average Order Value", value: "₹865", trend: "down", sublabel: "-2% vs last week" }
];

export const lowStockAlerts: LowStockAlert[] = [
  { productName: "Sudha Sharbati Atta", variantLabel: "10 kg Tiffin", unitsLeft: 28 },
  { productName: "Sudha Royal Garam Masala", variantLabel: "250 g Value Pack", unitsLeft: 12 }
];

export const recentOrders: Order[] = [
  {
    id: "ORD-2392",
    userName: "Anita Sharma",
    date: "2026-01-01",
    amount: 985,
    status: "pending",
    paymentStatus: "paid"
  },
  {
    id: "ORD-2388",
    userName: "Retail Partner - Prayagraj",
    date: "2025-12-31",
    amount: 12850,
    status: "processing",
    paymentStatus: "paid",
    courierTrackingId: "BLR334544"
  },
  {
    id: "ORD-2386",
    userName: "Vandana Singh",
    date: "2025-12-31",
    amount: 560,
    status: "shipped",
    paymentStatus: "paid",
    courierTrackingId: "DEL983443"
  }
];

export const serviceablePinCodes = ["211001", "211002", "211003", "221001", "222002", "110001"];
