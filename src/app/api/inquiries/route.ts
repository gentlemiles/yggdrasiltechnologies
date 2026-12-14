import { NextResponse } from "next/server";
import { getDb, serviceInquiries } from "@/db";
import { isDatabaseConfigured } from "@/lib/catalog-data";
import {
  buildAutoConciergeWhatsAppUrl,
  generateReference,
  sendTransactionalEmail,
} from "@/lib/notifications";
import { buildWhatsAppUrl } from "@/lib/site-config";
import { serviceInquiryCreateSchema } from "@/lib/validators";

const VERTICAL_PREFIX: Record<string, string> = {
  AUTO_CONCIERGE: "AUTO",
  IT_SOLUTIONS: "SOL",
  DRONE_BOOKING: "DRN",
  PORTFOLIO_QUOTE: "PRT",
  DATACENTER_WAITLIST: "DCN",
};

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = serviceInquiryCreateSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the highlighted inquiry fields.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const reference = generateReference(VERTICAL_PREFIX[data.vertical] || "INQ");

    let persisted = false;
    if (isDatabaseConfigured()) {
      try {
        const db = getDb();
        await db.insert(serviceInquiries).values({
          reference,
          vertical: data.vertical,
          customerName: data.customerName,
          email: data.email,
          phone: data.phone,
          organization: data.organization || null,
          productId: data.productId || null,
          payloadJson: data.payloadJson,
          status: "NEW",
        });
        persisted = true;
      } catch (dbErr) {
        console.error("Inquiry DB insert warning:", dbErr);
      }
    }

    let whatsappUrl = buildWhatsAppUrl(
      `Hello Yggdrasil Technologies Desk,\nInquiry Ref: *${reference}* (${data.vertical.replaceAll("_", " ")})\nName: ${data.customerName}\nEmail: ${data.email}\nPlease follow up with next steps.`
    );

    if (data.vertical === "AUTO_CONCIERGE") {
      whatsappUrl = buildAutoConciergeWhatsAppUrl({
        reference,
        customerName: data.customerName,
        vehicleTitle: String(data.payloadJson.vehicleTitle || "Custom Vehicle Sourcing"),
        targetBudget: String(data.payloadJson.targetBudget || "Flexible"),
        deliveryState: String(data.payloadJson.deliveryState || "FCT Abuja"),
        inspectionTier: String(data.payloadJson.inspectionTier || "Standard VIN + Auction Sheet"),
      });
    }

    const notifyTo = process.env.INQUIRY_NOTIFY_EMAIL || "yggdrasiltechie@gmail.com";
    await sendTransactionalEmail({
      to: notifyTo,
      subject: `[Yggdrasil ${data.vertical} ${reference}] ${data.customerName}`,
      text: [
        `Reference: ${reference}`,
        `Vertical: ${data.vertical}`,
        `Name: ${data.customerName}`,
        `Organization: ${data.organization || "N/A"}`,
        `Email: ${data.email}`,
        `Phone: ${data.phone}`,
        `Payload:\n${JSON.stringify(data.payloadJson, null, 2)}`,
      ].join("\n"),
    });

    return NextResponse.json(
      {
        reference,
        persisted,
        vertical: data.vertical,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/inquiries failed:", error);
    return NextResponse.json(
      { error: "Unable to submit inquiry right now. Please contact our Abuja WhatsApp desk." },
      { status: 500 }
    );
  }
}
