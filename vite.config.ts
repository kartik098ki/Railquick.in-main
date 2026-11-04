// Cloudflare Workers + vinext configuration for RailQuick (Free-Tier Compatible)
// Used when building/deploying via `npm run build:cf` or Cloudflare Workers CI
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
