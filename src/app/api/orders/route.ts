import { NextResponse } from "next/server";
import { getDb, ordersAndPreorders, type OrderLineItem } from "@/db";
import { getLiveCatalogSnapshot, isDatabaseConfigured } from "@/lib/catalog-data";
import {
  buildOrderWhatsAppConfirmation,
  generateReference,
  initializePaystackTransaction,
  sendTransactionalEmail,
} from "@/lib/notifications";
import { formatNgn } from "@/lib/pricing";
import { orderCreateSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = orderCreateSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted checkout fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const catalog = await getLiveCatalogSnapshot();
    const allProductsBySku = new Map(
      [...catalog.gadgets, ...catalog.automobiles].map((p) => [p.sku.toUpperCase(), p])
    );

    const lineItems: OrderLineItem[] = [];
    let hasInStock = false;
    let hasPreOrder = false;
    let totalAmountNgn = 0;
    let depositAmountNgn = 0;

    for (const reqItem of data.items) {
      const product = allProductsBySku.get(reqItem.sku.toUpperCase());
      if (!product || !product.isActive) {
        return NextResponse.json(
          { error: `Item ${reqItem.sku} is no longer available in the catalog.` },
          { status: 400 }
        );
      }

      // HARD BACKEND POLICY ENFORCEMENT: Reject any Automobile from cart checkout
      if (product.type === "AUTOMOBILE") {
        return NextResponse.json(
          {
            error: `Policy Violation: ${product.title} is an Automobile listing and strictly requires the Pre-Order Concierge drawer rather than instant cart checkout.`,
          },
          { status: 400 }
        );
      }

      if (product.availability === "OUT_OF_STOCK") {
        return NextResponse.json(
          { error: `${product.title} is currently out of stock.` },
          { status: 400 }
        );
      }

      const unitPriceNgn = product.computedNgn;
      const lineTotalNgn = unitPriceNgn * reqItem.quantity;
      const isPreOrder = product.availability === "PRE_ORDER";
      const lineDeposit = isPreOrder
        ? Math.round((lineTotalNgn * product.depositPct) / 100)
        : lineTotalNgn;

      if (isPreOrder) hasPreOrder = true;
      else hasInStock = true;

      totalAmountNgn += lineTotalNgn;
      depositAmountNgn += lineDeposit;

      lineItems.push({
        productId: product.id,
        sku: product.sku,
        title: product.title,
        quantity: reqItem.quantity,
        availability: isPreOrder ? "PRE_ORDER" : "IN_STOCK",
        selectedVariant: reqItem.selectedVariant,
        unitPriceNgn,
        lineTotalNgn,
        depositRequiredNgn: lineDeposit,
      });
    }

    const balanceAmountNgn = Math.max(0, totalAmountNgn - depositAmountNgn);
    const orderType =
      hasInStock && hasPreOrder
        ? "MIXED_GADGET"
        : hasPreOrder
          ? "PRE_ORDER_GADGET"
          : "IN_STOCK_GADGET";

    const reference = generateReference("YGG");
    const effectiveFx = Number(
      (catalog.settings.usdToNgnRate * (1 + catalog.settings.fxMarkupPct / 100)).toFixed(2)
    );

    let persisted = false;
    if (isDatabaseConfigured()) {
      try {
        const db = getDb();
        await db.insert(ordersAndPreorders).values({
          reference,
          orderType,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email,
          deliveryMethod: data.deliveryMethod,
          deliveryState: data.deliveryState,
          deliveryAddress: data.deliveryAddress || null,
          itemsJson: lineItems,
          fxRateSnapshot: effectiveFx.toFixed(2),
          depositAmountNgn: depositAmountNgn.toFixed(2),
          balanceAmountNgn: balanceAmountNgn.toFixed(2),
          totalAmountNgn: totalAmountNgn.toFixed(2),
          paymentProvider: data.paymentProvider,
          paystackReference: data.paymentProvider === "PAYSTACK" ? reference : null,
          paymentStatus: "PENDING_DEPOSIT",
          fulfillmentStatus: "PENDING_DEPOSIT",
          notes: data.notes || null,
        });
        persisted = true;
      } catch (dbErr) {
        console.error("Order DB insert warning:", dbErr);
      }
    }

    const paystack =
      data.paymentProvider === "PAYSTACK"
        ? await initializePaystackTransaction({
            email: data.email,
            amountNgn: depositAmountNgn,
            reference,
            metadata: {
              orderType,
              customerName: data.customerName,
              phone: data.phone,
              deliveryMethod: data.deliveryMethod,
              itemCount: lineItems.length,
            },
          })
        : null;

    const itemsSummary = lineItems
      .map((i) => `${i.quantity}x ${i.title} (${i.availability === "PRE_ORDER" ? "Pre-Order" : "In Stock"})`)
      .join("; ");

    const whatsappUrl = buildOrderWhatsAppConfirmation({
      reference,
      customerName: data.customerName,
      itemsSummary,
      depositAmountNgn,
      totalAmountNgn,
      deliveryMethod: data.deliveryMethod,
      deliveryState: data.deliveryState,
    });

    const notifyTo = process.env.INQUIRY_NOTIFY_EMAIL || "yggdrasiltechie@gmail.com";
    await sendTransactionalEmail({
      to: notifyTo,
      subject: `[Yggdrasil Order ${reference}] ${data.customerName} — ${formatNgn(totalAmountNgn)}`,
      text: [
        `Reference: ${reference}`,
        `Customer: ${data.customerName} (${data.phone} / ${data.email})`,
        `Order Type: ${orderType}`,
        `Delivery: ${data.deliveryMethod} — ${data.deliveryState} ${data.deliveryAddress || ""}`,
        `Items: ${itemsSummary}`,
        `Payable Today: ${formatNgn(depositAmountNgn)}`,
        `Balance on Arrival: ${formatNgn(balanceAmountNgn)}`,
        `Total: ${formatNgn(totalAmountNgn)}`,
        `FX Snapshot: ₦${effectiveFx}/$1`,
      ].join("\n"),
    });

    return NextResponse.json(
      {
        reference,
        persisted,
        orderType,
        totalAmountNgn,
        depositAmountNgn,
        balanceAmountNgn,
        fxRateSnapshot: effectiveFx,
        paystack,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders failed:", error);
    return NextResponse.json(
      { error: "Unable to process checkout request right now. Please try WhatsApp confirmation." },
      { status: 500 }
    );
  }
}
