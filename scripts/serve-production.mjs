import canonicalSlashes from "../data/canonical-slash-redirects.json" with { type: "json" };
import http from "node:http";
import redirects from "../data/route-redirects.json" with { type: "json" };
import next from "next";
const args = process.argv.slice(2);
const listen = args[args.indexOf("--listen") + 1] || process.env.PORT || "3000";
const address = listen.startsWith("tcp:")
  ? new URL(listen)
  : new URL(`tcp://127.0.0.1:${listen}`);
const application = next({
  dev: false,
  hostname: address.hostname,
  port: Number(address.port),
});
await application.prepare();
const handle = application.getRequestHandler();
const server = http.createServer((request, response) => {
  const url = new URL(request.url || "/", "http://localhost");
  const source = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
  const destination = redirects[source] || canonicalSlashes[url.pathname];
  if (destination) {
    response.writeHead(308, { Location: destination + url.search });
    response.end();
    return;
  }
  if (/^\/assets\/(motion|moments)\//.test(url.pathname))
    response.setHeader("X-Robots-Tag", "noindex, follow");
  return handle(request, response);
});
server.listen(Number(address.port), address.hostname, () =>
  console.log(`Production Next.js: http://${address.hostname}:${address.port}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)));
