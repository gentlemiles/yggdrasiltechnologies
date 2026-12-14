"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CatalogProductDTO } from "@/lib/catalog-data";

export interface SelectedVariant {
  storage?: string;
  ram?: string;
  color?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  title: string;
  brand: string;
  category: string;
  availability: "IN_STOCK" | "PRE_ORDER";
  leadTimeDays: number;
  depositPct: number;
  unitPriceNgn: number;
  unitPriceUsd: number;
  quantity: number;
  selectedVariant?: SelectedVariant;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalNgn: number;
  totalUsd: number;
  payableTodayNgn: number;
  balanceOnArrivalNgn: number;
  hasPreOrder: boolean;
  hasInStock: boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addItem: (product: CatalogProductDTO, selectedVariant?: SelectedVariant) => boolean;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "yggdrasil_cart_v1";
const CartContext = createContext<CartContextValue | null>(null);

function makeItemKey(sku: string, variant?: SelectedVariant): string {
  const parts = [sku, variant?.storage || "", variant?.ram || "", variant?.color || ""];
  return parts.join("|");
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          // Defensively ensure no automobile SKU could ever live in persisted storage
          setItems(parsed.filter((i) => !i.sku.startsWith("CAR-")));
        }
      }
    } catch {
      // Ignore corrupt localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  function addItem(product: CatalogProductDTO, selectedVariant?: SelectedVariant): boolean {
    // HARD UI INVARIANT: Automobiles NEVER enter cart checkout
    if (product.type === "AUTOMOBILE" || product.availability === "OUT_OF_STOCK") {
      return false;
    }

    const key = makeItemKey(product.sku, selectedVariant);
    const availability: "IN_STOCK" | "PRE_ORDER" =
      product.availability === "PRE_ORDER" ? "PRE_ORDER" : "IN_STOCK";

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(20, i.quantity + 1) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          sku: product.sku,
          title: product.title,
          brand: product.brand,
          category: product.category,
          availability,
          leadTimeDays: product.leadTimeDays,
          depositPct: product.depositPct,
          unitPriceNgn: product.computedNgn,
          unitPriceUsd: product.computedUsd,
          quantity: 1,
          selectedVariant,
        },
      ];
    });
    return true;
  }

  function updateQty(key: string, delta: number) {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function removeItem(key: string) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  function clearCart() {
    setItems([]);
  }

  const totals = useMemo(() => {
    let totalCount = 0;
    let totalNgn = 0;
    let totalUsd = 0;
    let payableTodayNgn = 0;
    let hasPreOrder = false;
    let hasInStock = false;

    for (const item of items) {
      totalCount += item.quantity;
      const lineNgn = item.unitPriceNgn * item.quantity;
      totalNgn += lineNgn;
      totalUsd += item.unitPriceUsd * item.quantity;

      if (item.availability === "PRE_ORDER") {
        hasPreOrder = true;
        payableTodayNgn += Math.round((lineNgn * item.depositPct) / 100);
      } else {
        hasInStock = true;
        payableTodayNgn += lineNgn;
      }
    }

    return {
      totalCount,
      totalNgn,
      totalUsd,
      payableTodayNgn,
      balanceOnArrivalNgn: Math.max(0, totalNgn - payableTodayNgn),
      hasPreOrder,
      hasInStock,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        cartOpen,
        setCartOpen,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
