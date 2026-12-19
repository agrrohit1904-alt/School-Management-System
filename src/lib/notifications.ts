import { NotificationType } from "@prisma/client";
import { prisma } from "./prisma";
import { buildWhatsAppDeepLink } from "./whatsapp-link";

interface SendNotificationInput {
  recipientName: string;
  recipientPhone: string;
  type: NotificationType;
  message: string;
  channel?: "WHATSAPP" | "SMS";
  metadata?: Record<string, unknown>;
}

/**
 * Modular WhatsApp/SMS notification dispatcher.
 * Always generates a WhatsApp deep link (https://wa.me/...) stored in metadata.
 * 1. Uses Meta WhatsApp Cloud API when WHATSAPP_API_TOKEN + WHATSAPP_PHONE_NUMBER_ID are set.
 * 2. Falls back to Twilio when TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM are set.
 * 3. Otherwise records WHATSAPP_DEEP_LINK (READY_LINK) in NotificationLog for 1-click wa.me sending.
 */
export async function sendNotification(input: SendNotificationInput) {
  const channel = input.channel ?? "WHATSAPP";
  const whatsappToken = process.env.WHATSAPP_API_TOKEN;
  const whatsappPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_WHATSAPP_FROM;

  const deepLink = buildWhatsAppDeepLink(input.recipientPhone, input.message);
  let provider = "WHATSAPP_DEEP_LINK";
  let status = "READY_LINK";

  // Normalize phone number for APIs (e.g. +919876543210 -> 919876543210)
  const cleanDigits = input.recipientPhone.replace(/[^\d]/g, "");

  if (whatsappToken && whatsappPhoneId && channel === "WHATSAPP") {
    provider = "META_WHATSAPP";
    try {
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${whatsappPhoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${whatsappToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanDigits,
            type: "text",
            text: { body: input.message },
          }),
        }
      );
      status = res.ok ? "SENT" : "FAILED";
    } catch {
      status = "FAILED";
    }
  } else if (twilioSid && twilioToken && twilioFrom) {
    provider = "TWILIO";
    try {
      const params = new URLSearchParams();
      params.append("From", channel === "WHATSAPP" ? `whatsapp:${twilioFrom}` : twilioFrom);
      params.append(
        "To",
        channel === "WHATSAPP" ? `whatsapp:${input.recipientPhone}` : input.recipientPhone
      );
      params.append("Body", input.message);

      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${authHeader}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: params.toString(),
        }
      );
      status = res.ok ? "SENT" : "FAILED";
    } catch {
      status = "FAILED";
    }
  }

  return prisma.notificationLog.create({
    data: {
      recipientName: input.recipientName,
      recipientPhone: input.recipientPhone,
      channel,
      provider,
      type: input.type,
      message: input.message,
      status,
      metadata: {
        ...(input.metadata ?? {}),
        deepLink,
      } as object,
    },
  });
}
