// Read-only copies of Next's real pre-rendered pages for existing SEO/asset tests.
// Production runs Next.js; out/ is inspection output, never the API host.
import fs from "node:fs/promises";
import path from "node:path";
// Vercel's Next adapter consumes/relocates prerendered files during
// onBuildComplete. It deploys native Next artifacts; out/ is only for local audits.
if (process.env.VERCEL) {
  console.log(
    "Vercel uses native Next.js output; local inspection copies are not deployed.",
  );
  process.exit(0);
}
const manifest = JSON.parse(
  await fs.readFile(".next/prerender-manifest.json", "utf8"),
);
await fs.rm("out", { recursive: true, force: true });
await fs.mkdir("out", { recursive: true });
await fs.cp("public", "out", { recursive: true });
await fs.cp(".next/static", "out/_next/static", { recursive: true });
for (const route of Object.keys(manifest.routes)) {
  if (route.startsWith("/api/") || route.startsWith("/_")) continue;
  const slug =
    route === "/" ? "index" : route.replace(/^\//, "").replace(/\/$/, "");
  const input = `.next/server/app/${slug}`;
  const output =
    route === "/"
      ? "out/index.html"
      : /\.[a-z]+$/i.test(route)
        ? `out${route}`
        : `out/${slug}/index.html`;
  await fs.mkdir(path.dirname(output), { recursive: true });
  try {
    await fs.copyFile(input + ".html", output);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await fs.copyFile(input + ".body", output);
  }
}
await fs.copyFile(".next/server/app/_not-found.html", "out/404.html");
console.log(
  "Pre-rendered inspection artifacts copied; production uses the Next.js runtime.",
);
