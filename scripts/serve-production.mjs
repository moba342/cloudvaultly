import canonicalSlashes from "../data/canonical-slash-redirects.json" with { type: "json" };
import http from "node:http";
import fs from "node:fs";
import { createRequire } from "node:module";
import redirects from "../data/route-redirects.json" with { type: "json" };
// Use the handler shipped by the existing, declared serve dependency. Its CLI
// drops redirect query strings; intercept migrated URLs before static serving.
const requireFromServe = createRequire(
  import.meta.resolve("serve/package.json"),
);
const serveHandler = requireFromServe("serve-handler");
const config = JSON.parse(
  fs.readFileSync(new URL("../serve.json", import.meta.url)),
);
const args = process.argv.slice(2);
const listen = args[args.indexOf("--listen") + 1] || process.env.PORT || "3000";
const address = listen.startsWith("tcp:")
  ? new URL(listen)
  : new URL(`tcp://127.0.0.1:${listen}`);
const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", "http://localhost");
  const source = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
  const destination = redirects[source] || canonicalSlashes[url.pathname];
  if (destination) {
    response.writeHead(308, { Location: destination + url.search });
    response.end();
    return;
  }
  return serveHandler(request, response, {
    ...config,
    public: "out",
    redirects: [],
  });
});
server.listen(Number(address.port), address.hostname, () =>
  console.log(`Production export: http://${address.hostname}:${address.port}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)));
