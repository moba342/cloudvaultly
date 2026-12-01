# Paid notifications

Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the server environment used by both the merchant verification command and Vercel. Start the bot in your private chat, or add it to the owner-selected group/channel with permission to post. CHAT_ID accepts positive private IDs, negative group/channel IDs, or an explicit public @channel username. Set a random CRON_SECRET of at least 32 characters. Never commit these values.

The existing independently verified wallet-receipt operation atomically persists Paid, committed stock and one pending event. It then attempts Telegram delivery. No payment gateway/callback is active and no new processor is introduced. This is merchant-reviewed receipt evidence, not automated blockchain verification. Historical Paid orders are not backfilled.

Only order ID, actual verified USDT amount, currency and transaction reference are sent, in plain text with link previews disabled and content protection requested. No customer records, addresses, access codes or secrets are sent or logged.

Failed sends remain in the encrypted private Blob journal. The protected GET /api/internal/notifications/telegram/ worker retries due events, honoring Telegram retry_after and exponential backoff (30 seconds through one hour). Leases expire after two minutes to recover crashed workers. The default Vercel cron is daily at 00:00 UTC (Hobby-compatible; actual scheduling precision depends on plan). For faster retries, invoke the same endpoint with Authorization: Bearer <CRON_SECRET> from an approved frequent scheduler, or change the cron interval on Pro/Enterprise. Up to ten notifications are attempted per invocation; monitor/drain backlogs accordingly. Missing configuration returns 503 and retains events. Bad credentials require operator correction; retries remain queued.

Repeated verification and concurrent workers cannot duplicate an acknowledged event. At-least-once delivery has an unavoidable edge: if Telegram accepts a message but its response or the subsequent persistence is lost, recovery may resend it. Telegram sendMessage provides no idempotency key. Durable acknowledgment and leases minimize this without risking permanently lost alerts. Notification failures never downgrade Paid or release committed stock.

Tests use mocked Telegram responses; no synthetic Payment Confirmed messages are sent to real chats. Deployment and a real end-to-end notification require configured credentials and a genuinely verified payment. Obtain release approval before publishing.

## Owner-selected channel update (2026-12-01)

The owner selected the channel/group `@cloudvaultly`. The worker now also accepts negative numeric group/channel IDs and explicitly selected public @channel usernames. Add the bot to the target channel with posting permission, or to the group with permission to send messages. Private groups without a public username need their actual negative numeric chat ID. TELEGRAM_BOT_TOKEN remains required; a channel name alone cannot authenticate a bot. Successful delivery must return the matching chat identity/type. Failed access, wrong destination responses and missing bot credentials retain the notification for retry. This supersedes the private-only configuration description above.
