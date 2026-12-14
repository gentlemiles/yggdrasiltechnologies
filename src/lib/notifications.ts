import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { COMPANY_INFO, buildWhatsAppUrl } from "@/lib/site-config";
import { formatNgn } from "@/lib/pricing";

export function generateReference(prefix: string): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

export interface PaystackInitParams {
  email: string;
  amountNgn: number;
  reference: string;
  metadata?: Record<string, unknown>;
}

export interface PaystackInitResult {
  mode: "LIVE" | "STUB";
  authorizationUrl: string | null;
  reference: string;
  message: string;
}

/**
 * Initializes a Paystack checkout session when PAYSTACK_SECRET_KEY is configured,
 * or returns a clean stub confirmation payload for staging/local QA.
 */
export async function initializePaystackTransaction(
  params: PaystackInitParams
): Promise<PaystackInitResult> {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || secretKey.includes("REPLACE_WITH")) {
    return {
      mode: "STUB",
      authorizationUrl: null,
      reference: params.reference,
      message:
        "Paystack test/live secret key not configured yet — order recorded with instant WhatsApp Concierge payment confirmation.",
    };
  }

  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: params.email,
        amount: Math.round(params.amountNgn * 100), // Paystack expects kobo
        currency: "NGN",
        reference: params.reference,
        callback_url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://yggdrasiltechnologies.com"}/?order_ref=${encodeURIComponent(params.reference)}`,
        metadata: params.metadata,
      }),
    });

    const json = (await res.json()) as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string };
    };

    if (!res.ok || !json.status || !json.data?.authorization_url) {
      return {
        mode: "STUB",
        authorizationUrl: null,
        reference: params.reference,
        message: json.message || "Paystack gateway unavailable — fallback to WhatsApp confirmation.",
      };
    }

    return {
      mode: "LIVE",
      authorizationUrl: json.data.authorization_url,
      reference: params.reference,
      message: "Paystack checkout session initialized.",
    };
  } catch {
    return {
      mode: "STUB",
      authorizationUrl: null,
      reference: params.reference,
      message: "Network timeout reaching Paystack — order logged for WhatsApp confirmation.",
    };
  }
}

export function verifyPaystackSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signatureHeader) return false;
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Best-effort Hostinger Webmail / SMTP transactional email dispatcher.
 * Never throws to block user order/inquiry persistence if SMTP env vars are unconfigured.
 */
export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass || pass.includes("REPLACE_WITH")) {
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE !== "false",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"${COMPANY_INFO.legalName}" <${user}>`,
      to: params.to,
      subject: params.subject,
      text: params.text,
    });
    return true;
  } catch {
    return false;
  }
}

export function buildOrderWhatsAppConfirmation(params: {
  reference: string;
  customerName: string;
  itemsSummary: string;
  depositAmountNgn: number;
  totalAmountNgn: number;
  deliveryMethod: string;
  deliveryState: string;
}): string {
  const lines = [
    `Hello Yggdrasil Technologies Desk,`,
    `I just submitted order *${params.reference}*.`,
    ``,
    `Customer: ${params.customerName}`,
    `Items: ${params.itemsSummary}`,
    `Total: ${formatNgn(params.totalAmountNgn)}`,
    `Payable Today (Deposit/Full): ${formatNgn(params.depositAmountNgn)}`,
    `Delivery: ${params.deliveryMethod.replaceAll("_", " ")} (${params.deliveryState})`,
    ``,
    `Please confirm dispatch/pre-order allocation.`,
  ];
  return buildWhatsAppUrl(lines.join("\n"));
}

export function buildAutoConciergeWhatsAppUrl(params: {
  reference: string;
  customerName: string;
  vehicleTitle: string;
  targetBudget: string;
  deliveryState: string;
  inspectionTier: string;
}): string {
  const lines = [
    `Hello Yggdrasil Automobile Concierge,`,
    `Pre-Order Sourcing Request *${params.reference}*`,
    ``,
    `Client: ${params.customerName}`,
    `Vehicle: ${params.vehicleTitle}`,
    `Target Budget: ${params.targetBudget}`,
    `Delivery State: ${params.deliveryState}`,
    `Inspection Tier: ${params.inspectionTier}`,
    ``,
    `I'd like to schedule VIN verification & sourcing contract terms.`,
  ];
  return buildWhatsAppUrl(lines.join("\n"));
}
