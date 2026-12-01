import { randomUUID } from "node:crypto";
import type { Repository } from "./core";

type Settings = { token?: string; chatId?: string };
export function telegramSettings(): Settings {
  return {
    token: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,
  };
}

/** Durable outbox. No customer identity, wallet credentials or provider errors leave this module. */
export async function deliverPaidNotifications(
  repository: Repository,
  settings = telegramSettings(),
  transport: typeof fetch = fetch,
  clock = Date.now,
) {
  const { token, chatId } = settings;
  // The owner may explicitly choose a private chat, group, or public channel.
  if (
    !token ||
    !chatId ||
    !/^\d+:[A-Za-z0-9_-]+$/.test(token) ||
    !/^(?:-?[1-9]\d*|@[A-Za-z][A-Za-z0-9_]{4,31})$/.test(chatId || "")
  )
    return { configured: false, delivered: 0, deferred: 0 };
  let delivered = 0,
    deferred = 0;
  const started = clock();
  // Bound execution for serverless requests. Each fetch has its own timeout.
  for (let batch = 0; batch < 10 && clock() - started < 20000; batch++) {
    const leaseToken = randomUUID();
    let claimed:
      | { id: string; amount: string; currency: string; reference: string }
      | undefined;
    for (let attempt = 0; attempt < 8; attempt++) {
      const { state, version } = await repository.read();
      const now = clock();
      const order = state.orders.find(
        (o) =>
          o.paymentStatus === "paid" &&
          o.paidNotification &&
          !o.paidNotification.deliveredAt &&
          o.paidNotification.nextAttemptAt <= now &&
          (!o.paidNotification.lease || o.paidNotification.lease.until <= now),
      );
      if (!order?.paidNotification) break;
      const event = order.paidNotification;
      event.lease = { token: leaseToken, until: now + 120000 };
      event.attempts++;
      if (await repository.write(state, version)) {
        claimed = {
          id: order.id,
          amount: event.amount,
          currency: event.currency,
          reference: event.reference,
        };
        break;
      }
    }
    if (!claimed) break;
    let success = false,
      retryAfter = 0;
    try {
      const response = await transport(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: `Payment Confirmed\nOrder ID: ${claimed.id}\nVerified amount: ${claimed.amount}\nCurrency: ${claimed.currency}\nPayment reference: ${claimed.reference}`,
            protect_content: true,
            link_preview_options: { is_disabled: true },
          }),
          signal: AbortSignal.timeout(8000),
          redirect: "error",
        },
      );
      const body = await response.json();
      const chat = body.result?.chat;
      const destinationMatches = chatId.startsWith("@")
        ? ["channel", "supergroup"].includes(chat?.type) &&
          typeof chat?.username === "string" &&
          chat.username.toLowerCase() === chatId.slice(1).toLowerCase()
        : String(chat?.id) === chatId &&
          (chatId.startsWith("-")
            ? ["group", "supergroup", "channel"].includes(chat?.type)
            : chat?.type === "private");
      success =
        response.ok &&
        body.ok === true &&
        Number.isSafeInteger(body.result?.message_id) &&
        destinationMatches;
      if (
        Number.isSafeInteger(body.parameters?.retry_after) &&
        body.parameters.retry_after > 0
      )
        retryAfter = Math.min(body.parameters.retry_after, 604800) * 1000;
    } catch {
      // Never log exceptions: fetch errors can contain the bot token in the URL.
    }
    // Only acknowledge our claim. Delivery failures never touch payment or stock.
    let saved = false;
    for (let attempt = 0; attempt < 8; attempt++) {
      const { state, version } = await repository.read();
      const event = state.orders.find(
        (o) => o.id === claimed.id,
      )?.paidNotification;
      if (!event || event.lease?.token !== leaseToken) break;
      if (success) event.deliveredAt = new Date(clock()).toISOString();
      else
        event.nextAttemptAt =
          clock() +
          Math.max(
            retryAfter,
            Math.min(3600000, 30000 * 2 ** Math.min(event.attempts - 1, 7)),
          );
      delete event.lease;
      if (await repository.write(state, version)) {
        saved = true;
        break;
      }
    }
    if (success && saved) delivered++;
    else deferred++;
  }
  return { configured: true, delivered, deferred };
}
