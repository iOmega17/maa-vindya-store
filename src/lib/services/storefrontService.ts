import {
  lowStockAlerts,
  products,
  recentOrders,
  salesMetrics,
  serviceablePinCodes,
} from "@/lib/data/products";
import { CartItem, LowStockAlert, Order, Product, ProductVariant, SalesMetric } from "@/lib/types";
import { z } from "zod";

export function getFeaturedProducts(): Product[] {
  return products.filter((product) => product.featured);
}

export function getCatalog(): Product[] {
  return products;
}

export function getProductById(productId: string): Product | undefined {
  return products.find((product) => product.id === productId);
}

export function getProductVariant(
  productId: string,
  variantId: string,
): ProductVariant | undefined {
  return products
    .find((product) => product.id === productId)
    ?.variants.find((variant) => variant.id === variantId);
}

export function simulateStockReservation(items: CartItem[]): boolean {
  return items.every((item) => {
    const variant = getProductVariant(item.productId, item.variantId);
    if (!variant) return false;
    if (variant.stockStatus === "out") return false;
    if (variant.stockStatus === "low" && item.quantity > 5) return false;
    return true;
  });
}

const pinCodeSchema = z.string().regex(/^[0-9]{6}$/);

export function validatePinCode(pinCode: string): boolean {
  const result = pinCodeSchema.safeParse(pinCode);
  if (!result.success) return false;
  return serviceablePinCodes.includes(result.data);
}

export type PaymentMode = "upi" | "card" | "netbanking";

export function simulateRazorpayOrder(payload: {
  amount: number;
  customerName: string;
  pinCode: string;
  mode: PaymentMode;
}) {
  const isServiceable = validatePinCode(payload.pinCode);
  if (!isServiceable) {
    throw new Error("We are yet to serve this pin code. Please choose another address.");
  }

  return {
    orderId: `RAZ-${Math.floor(Math.random() * 100000)}`,
    paymentReference: `${payload.mode.toUpperCase()}-${Date.now()}`,
    amount: payload.amount,
  };
}

export function getSalesMetrics(): SalesMetric[] {
  return salesMetrics;
}

export function getLowStockAlerts(): LowStockAlert[] {
  return lowStockAlerts;
}

export function getRecentOrders(): Order[] {
  return recentOrders;
}
