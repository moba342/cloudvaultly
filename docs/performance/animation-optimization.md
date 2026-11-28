# Animation optimization and collection showcase

The attached list/card/pack component is adapted into `components/ui/animated-collection.tsx` on All Products, using two existing approved products (AWS vCPU and Azure GPT AI), exact catalog prices, existing responsive illustrations and native product links. The full 20-product catalog remains intact. Phosphor and the installed Framer Motion package replace the sample's extra icon/animation dependencies. No stock images, fabricated bundle, rating or placeholder product IDs are used.

The showcase has a reserved stage to prevent the product grid from jumping during view changes. Only two products receive layout projection. Transitions use position, scale and opacity without animated blur filters. All views retain keyboard product links. Reduced-motion stack view displays cards side by side without rotations.

## Hero rendering budget

All 72 original SVG paths and their geometry/colors remain. Previously, Framer Motion wrote opacity/dash attributes on every path per frame. Paths are now memoized plain SVG nodes, with CSS motion on 24 paths at desktop and 12 on mobile/coarse-pointer devices. The rest retain static strokes. Intersection/visibility state pauses offscreen and hidden-tab work; reduced motion disables it. Pinned chapters and vendor animation sources are unchanged.

## Paired local sample

Five-second headless Chrome samples on the same local production server, with 1440px unthrottled and 390px at 4× CPU throttling. The JSON reports preserve actual values. These are synthetic frame-interval measurements, not guarantees for every device or GPU.

| Measurement | Before | After |
| --- | ---: | ---: |
| Desktop sampled FPS | 60.0 | 60.0 |
| Throttled mobile sampled FPS | 34.2 | 60.0 |
| Throttled mobile p95 frame interval | 33.4 ms | 16.7 ms |
| Throttled mobile estimated missed 60 Hz intervals | 130 | 0 |
| Desktop Hero attribute mutations | 65,232 | 0 |
| Mobile Hero attribute mutations | 37,368 | 0 |
| Mobile sampled script time | 188.5 ms | 13.6 ms |

The missed-interval estimate derives from rAF intervals against a 60 Hz baseline; it is not a hardware dropped-frame counter. One paired sample is recorded, not a statistical benchmark. Repeat using `PERF_BASE_URL=http://127.0.0.1:4182 node scripts/profile-rendering.mjs path/to/report.json` after serving the production export. The tool requires an installed Playwright Chromium or `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

No local commit is authorized. Deployment must use the working tree directly; the GitHub branch remains at its existing commit unless separately updated through an authorized workflow.
