export type StockStatus = "in-stock" | "low" | "out";

export type NutritionalFact = {
  label: string;
  value: string;
};

export type ProductVariant = {
  id: string;
  label: string;
  weight: number;
  unit: "g" | "kg" | "l";
  price: number;
  stockStatus: StockStatus;
};

export type Product = {
  id: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  category: "atta" | "oil" | "masala";
  heroCopy: string;
  badges: string[];
  featured: boolean;
  images: string[];
  nutritionalFacts: NutritionalFact[];
  variants: ProductVariant[];
  storageTips: string;
};

export type CartItem = {
  productId: string;
  variantId: string;
  quantity: number;
};

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  userName: string;
  date: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: "paid" | "cod" | "refunded";
  courierTrackingId?: string;
};

export type Address = {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pinCode: string;
  phone: string;
};

export type SalesMetric = {
  label: string;
  value: string;
  trend: "up" | "down" | "steady";
  sublabel?: string;
};

export type LowStockAlert = {
  productName: string;
  variantLabel: string;
  unitsLeft: number;
};
