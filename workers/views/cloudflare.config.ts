import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "stephenfang-blog-views",
    entrypoint: "./src/index.js",
    compatibilityDate: "2026-12-22",
    env: {
      DB: bindings.d1({
        id: "7fb41e25-0019-400f-8e0a-b97b058da934",
        name: "stephenfang-blog-views",
      }),
      RATE_LIMIT: bindings.rateLimit({
        namespace: "620241",
        simple: { limit: 30, period: 60 },
      }),
    },
    observability: {
      enabled: true,
      traces: { enabled: true },
    },
  },
});
