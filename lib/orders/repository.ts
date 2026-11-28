import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { OrderError, type Journal, type Repository } from "./core";

export function encryptionKey() {
  const key = process.env.ORDER_ENCRYPTION_KEY;
  if (!key || !/^[a-f0-9]{64}$/i.test(key))
    throw new OrderError(503, "Order storage is not configured.");
  return Buffer.from(key, "hex");
}
export function encryptJournal(state: Journal) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from("cloudvaultly-orders-v1"));
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(state), "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]);
}
export function decryptJournal(data: Buffer): Journal {
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    data.subarray(0, 12),
  );
  decipher.setAAD(Buffer.from("cloudvaultly-orders-v1"));
  decipher.setAuthTag(data.subarray(12, 28));
  const state = JSON.parse(
    Buffer.concat([
      decipher.update(data.subarray(28)),
      decipher.final(),
    ]).toString("utf8"),
  );
  if (
    state.version !== 1 ||
    !Array.isArray(state.orders) ||
    !state.limits ||
    typeof state.limits !== "object"
  )
    throw new Error("Invalid order journal");
  return state;
}
export const journalPath = () =>
  `orders/${process.env.ORDER_STORE_NAMESPACE || "production"}/state.enc`;
export function storageConfigured() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN &&
    /^[a-f0-9]{64}$/i.test(process.env.ORDER_ENCRYPTION_KEY || ""),
  );
}
export const repository: Repository = {
  async read() {
    if (!storageConfigured())
      throw new OrderError(503, "Order storage is not configured.");
    const blob = await get(journalPath(), {
      access: "private",
      useCache: false,
    });
    if (!blob || blob.statusCode !== 200)
      throw new OrderError(503, "Order storage is not initialized.");
    if (blob.blob.size > 16000000)
      throw new OrderError(503, "Order storage requires maintenance.");
    return {
      state: decryptJournal(
        Buffer.from(await new Response(blob.stream).arrayBuffer()),
      ),
      version: blob.blob.etag,
    };
  },
  async write(state, version) {
    const encrypted = encryptJournal(state);
    if (encrypted.byteLength > 16000000)
      throw new OrderError(
        503,
        "Order storage requires maintenance. Your cart is unchanged.",
      );
    try {
      await put(journalPath(), encrypted, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        ifMatch: version,
        contentType: "application/octet-stream",
        cacheControlMaxAge: 0,
      });
      return true;
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) return false;
      throw error;
    }
  },
};
