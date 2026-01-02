"use client";

import { createContext, startTransition, useContext, useEffect, useMemo, useState } from "react";
import { getCatalog, getProductVariant } from "@/lib/services/storefrontService";
import { CartItem, Product } from "@/lib/types";

const STORAGE_KEY = "mv-cart-state";

type DetailedCartItem = CartItem & {
  product: Product;
  variantLabel: string;
  price: number;
};

type CartContextValue = {
  items: DetailedCartItem[];
  isOpen: boolean;
  totalQuantity: number;
  subtotal: number;
  addItem: (payload: CartItem) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleDrawer: (forceState?: boolean) => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const catalog = getCatalog();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const cached = window.localStorage.getItem(STORAGE_KEY);
    if (cached) {
      try {
        startTransition(() => {
          setCart(JSON.parse(cached));
        });
      } catch (error) {
        console.warn("Unable to parse cart cache", error);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }
  }, [cart]);

  const items = useMemo<DetailedCartItem[]>(() => {
    return cart
      .map((line) => {
        const product = catalog.find((prod) => prod.id === line.productId);
        const variant = getProductVariant(line.productId, line.variantId);
        if (!product || !variant) return undefined;
        return {
          ...line,
          product,
          variantLabel: variant.label,
          price: variant.price,
        };
      })
      .filter((item): item is DetailedCartItem => Boolean(item));
  }, [cart, catalog]);

  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const addItem = (payload: CartItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === payload.productId && item.variantId === payload.variantId,
      );
      if (existing) {
        return prev.map((item) =>
          item === existing ? { ...item, quantity: item.quantity + payload.quantity } : item,
        );
      }
      return [...prev, payload];
    });
    setIsOpen(true);
  };

  const updateQuantity = (productId: string, variantId: string, quantity: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (productId: string, variantId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId || item.variantId !== variantId));
  };

  const clearCart = () => setCart([]);

  const toggleDrawer = (forceState?: boolean) => {
    if (typeof forceState === "boolean") {
      setIsOpen(forceState);
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const value: CartContextValue = {
    items,
    subtotal,
    totalQuantity,
    isOpen,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    toggleDrawer,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
