export interface FxPricingInput {
  priceUsd: number;
  priceNgnOverride?: number | null;
  usdToNgnRate: number;
  fxMarkupPct?: number;
}

export interface ComputedPrice {
  ngn: number;
  usd: number;
  effectiveRate: number;
  isManualNgnOverride: boolean;
}

/**
 * Computes live Naira (₦) and USD ($) figures using Admin FX controls
 * with per-SKU manual NGN override support.
 */
export function computeProductPrice(input: FxPricingInput): ComputedPrice {
  const markupMultiplier = 1 + (input.fxMarkupPct ?? 0) / 100;
  const effectiveRate = Number((input.usdToNgnRate * markupMultiplier).toFixed(2));

  if (input.priceNgnOverride != null && input.priceNgnOverride > 0) {
    return {
      ngn: Math.round(input.priceNgnOverride),
      usd: Number((input.priceNgnOverride / effectiveRate).toFixed(2)),
      effectiveRate,
      isManualNgnOverride: true,
    };
  }

  const computedNgn = Math.round((input.priceUsd * effectiveRate) / 500) * 500;
  return {
    ngn: computedNgn,
    usd: Number(input.priceUsd.toFixed(2)),
    effectiveRate,
    isManualNgnOverride: false,
  };
}

export function formatNgn(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Runtime domain guard ensuring Automobiles can never enter cart checkout or IN_STOCK state.
 */
export function enforceAutomobilePreOrderInvariant(params: {
  type: "GADGET" | "AUTOMOBILE";
  availability: string;
  stockQty?: number;
}) {
  if (params.type === "AUTOMOBILE") {
    if (params.availability !== "PRE_ORDER_ONLY" && params.availability !== "OUT_OF_STOCK") {
      throw new Error("Policy Violation: Automobile listings are strictly locked to PRE_ORDER_ONLY or OUT_OF_STOCK.");
    }
    if ((params.stockQty ?? 0) > 0) {
      throw new Error("Policy Violation: Automobile listings cannot carry instant-checkout stock quantity.");
    }
  }
}
