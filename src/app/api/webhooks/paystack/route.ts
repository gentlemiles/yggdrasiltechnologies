import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, ordersAndPreorders } from "@/db";
import { isDatabaseConfigured } from "@/lib/catalog-data";
import { verifyPaystackSignature } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-paystack-signature");

    if (!verifyPaystackSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid Paystack signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: { reference?: string; amount?: number };
    };

    if (event.event === "charge.success" && event.data?.reference && isDatabaseConfigured()) {
      const db = getDb();
      const [order] = await db
        .select()
        .from(ordersAndPreorders)
        .where(eq(ordersAndPreorders.reference, event.data.reference))
        .limit(1);

      if (order) {
        const paidNgn = (event.data.amount || 0) / 100;
        const totalNgn = Number(order.totalAmountNgn);
        const isPaidInFull = paidNgn >= totalNgn - 100;

        await db
          .update(ordersAndPreorders)
          .set({
            paymentStatus: isPaidInFull ? "PAID_IN_FULL" : "DEPOSIT_CONFIRMED",
            fulfillmentStatus: "DEPOSIT_CONFIRMED",
            updatedAt: new Date(),
          })
          .where(eq(ordersAndPreorders.id, order.id));
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("POST /api/webhooks/paystack failed:", error);
    return NextResponse.json({ error: "Webhook processing error" }, { status: 500 });
  }
}
