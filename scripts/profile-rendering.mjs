import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
const base = process.env.PERF_BASE_URL || "http://127.0.0.1:4182";
const executablePath =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ||
  (existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : undefined);
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({ headless: true, executablePath });
const reports = [];
for (const [width, rate] of [
  [1440, 1],
  [390, 4],
]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  await cdp.send("Performance.enable");
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForFunction(() =>
    document.querySelector('[data-moment-mounted="1"]'),
  );
  const before = (await cdp.send("Performance.getMetrics")).metrics;
  const sample = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const frames = [];
        let previous = 0;
        let first = 0;
        let mutations = 0;
        let longTasks = 0;
        const root = document.querySelector(".hero-background-paths");
        const mo = new MutationObserver(
          (entries) => (mutations += entries.length),
        );
        if (root) mo.observe(root, { subtree: true, attributes: true });
        const po = new PerformanceObserver(
          (list) => (longTasks += list.getEntries().length),
        );
        po.observe({ type: "longtask" });
        const tick = (t) => {
          if (!first) first = t;
          if (previous) frames.push(t - previous);
          previous = t;
          if (t - first < 5000) requestAnimationFrame(tick);
          else {
            mo.disconnect();
            po.disconnect();
            const sorted = [...frames].sort((a, b) => a - b);
            resolve({
              frames: frames.length,
              fps: (1000 * frames.length) / (t - first),
              p95FrameMs: sorted[Math.floor(sorted.length * 0.95)],
              maxFrameMs: sorted.at(-1),
              estimatedMissed60HzIntervals: frames.reduce(
                (n, dt) => n + Math.max(0, Math.round(dt / (1000 / 60)) - 1),
                0,
              ),
              heroAttributeMutations: mutations,
              longTasks,
            });
          }
        };
        requestAnimationFrame(tick);
      }),
  );
  const after = (await cdp.send("Performance.getMetrics")).metrics;
  const metric = (name) =>
    after.find((m) => m.name === name).value -
    before.find((m) => m.name === name).value;
  const report = {
    width,
    cpuThrottle: rate,
    ...sample,
    taskSeconds: metric("TaskDuration"),
    scriptSeconds: metric("ScriptDuration"),
  };
  reports.push(report);
  console.log(report);
  await page.close();
}
await browser.close();
await writeFile(
  process.argv[2] || "docs/performance/rendering-current.json",
  JSON.stringify(reports, null, 2) + "\n",
);
