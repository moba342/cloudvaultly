// Explicit operator command. Secrets must already be in the environment.
// Initialize once; never overwrite an existing order journal.
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { stripTypeScriptTypes } from "node:module";
import { get, put, del, BlobPreconditionFailedError } from "@vercel/blob";
const temporary = await mkdtemp(
  new URL("../.next/order-operations-", import.meta.url),
);
try {
  for (const name of ["core", "repository"]) {
    const source = await readFile(
      new URL(`../lib/orders/${name}.ts`, import.meta.url),
      "utf8",
    );
    const result = stripTypeScriptTypes(source, { mode: "transform" })
      .replace('"./core"', '"./core.mjs"')
      .replace(
        '"@vercel/blob"',
        JSON.stringify(import.meta.resolve("@vercel/blob")),
      );
    await writeFile(`${temporary}/${name}.mjs`, result);
  }
  const storage = await import(pathToFileURL(`${temporary}/repository.mjs`));
  if (!storage.storageConfigured())
    throw new Error("Storage environment is incomplete");
  const pathname = storage.journalPath();
  const current = await get(pathname, { access: "private", useCache: false });
  if (current) {
    await storage.repository.read();
    console.log("Existing encrypted journal verified; preserved.");
  } else {
    await put(
      pathname,
      storage.encryptJournal({ version: 1, orders: [], limits: {} }),
      {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: "application/octet-stream",
        cacheControlMaxAge: 0,
      },
    );
    await storage.repository.read();
    console.log(
      "Private encrypted order journal initialized and independently read.",
    );
  }
  const diagnostic = `orders/diagnostics/${randomUUID()}.enc`;
  try {
    const bytes = storage.encryptJournal({
      version: 1,
      orders: [],
      limits: {},
    });
    const created = await put(diagnostic, bytes, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/octet-stream",
      cacheControlMaxAge: 0,
    });
    const read = await get(diagnostic, { access: "private", useCache: false });
    if (
      !read ||
      read.statusCode !== 200 ||
      storage.decryptJournal(
        Buffer.from(await new Response(read.stream).arrayBuffer()),
      ).version !== 1
    )
      throw new Error("Private read verification failed");
    const updated = await put(diagnostic, bytes, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      ifMatch: read.blob.etag,
      cacheControlMaxAge: 0,
    });
    let rejected = false;
    try {
      await put(diagnostic, bytes, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        ifMatch: '"invalid-etag"',
        cacheControlMaxAge: 0,
      });
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError) rejected = true;
      else throw error;
    }
    if (!rejected || !updated.etag)
      throw new Error("Conditional-write verification failed");
    const anonymous = await fetch(created.url);
    if (anonymous.ok)
      throw new Error("Store unexpectedly allows anonymous reads");
    console.log(
      "Storage checks passed: encrypted round trip, conditional write, stale-write rejection, anonymous access denied.",
    );
  } finally {
    await del(diagnostic);
  }
  // Exercise the actual order transaction against real private storage, using
  // an isolated synthetic journal. Never create a production customer order.
  const previousNamespace = process.env.ORDER_STORE_NAMESPACE;
  process.env.ORDER_STORE_NAMESPACE = `diagnostics/runtime-${randomUUID()}`;
  const isolatedPath = storage.journalPath();
  try {
    await put(
      isolatedPath,
      storage.encryptJournal({ version: 1, orders: [], limits: {} }),
      {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: false,
        cacheControlMaxAge: 0,
      },
    );
    const { placeOrder } = await import(pathToFileURL(`${temporary}/core.mjs`));
    const fixture = {
      repository: storage.repository,
      catalog: [
        {
          slug: "diagnostic-only",
          name: "Synthetic storage diagnostic",
          variations: [{ id: "fixture", name: "Fixture", priceCents: 1500 }],
        },
      ],
      input: {
        customer: {
          name: "Synthetic Diagnostic",
          email: "diagnostic@example.invalid",
        },
        lines: [{ slug: "diagnostic-only", variation: "fixture", quantity: 2 }],
      },
      accessCode: "x".repeat(43),
      eligibility: () => ({ allowed: true, quantity: 2 }),
      rateKey: "storage-diagnostic",
    };
    const attempts = [
      { ...fixture, key: randomUUID() },
      { ...fixture, key: randomUUID() },
    ];
    const results = await Promise.allSettled(attempts.map(placeOrder));
    const winner = results.findIndex((result) => result.status === "fulfilled");
    if (
      winner < 0 ||
      results.filter((result) => result.status === "fulfilled").length !== 1
    )
      throw new Error("Atomic stock diagnostic failed");
    const replay = await placeOrder(attempts[winner]);
    const saved = await storage.repository.read();
    if (
      saved.state.orders.length !== 1 ||
      saved.state.orders[0].id !== replay.id ||
      replay.paymentStatus !== "unpaid" ||
      replay.subtotalCents !== 3000
    )
      throw new Error("Durable order diagnostic failed");
    console.log(
      "Real private-storage order transaction passed: persistence, idempotency, concurrent stock reservation and unpaid status. Synthetic diagnostic removed; production orders untouched.",
    );
  } finally {
    if (previousNamespace === undefined)
      delete process.env.ORDER_STORE_NAMESPACE;
    else process.env.ORDER_STORE_NAMESPACE = previousNamespace;
    await del(isolatedPath);
  }
} catch (error) {
  console.error("Failure category:", error.name, error.cause?.code || "");
  console.error(
    "Order storage initialization/check failed. Credentials and provider responses withheld.",
  );
  process.exitCode = 1;
} finally {
  await rm(temporary, { recursive: true, force: true });
}
