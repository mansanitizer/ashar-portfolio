import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
const files = (dir) =>
  readdirSync(resolve(__dirname, dir))
    .filter((p) => p.endsWith(".html"))
    .map((p) => dir + "/" + p);
const entries = [
  "index.html",
  "playground.html",
  "projects.html",
  "blog.html",
  "game.html",
  "prep.html",
  "404.html",
  ...files("projects"),
  ...files("blog"),
];
export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        entries.map((p) => [
          p.replace(/\.html$/, "").replaceAll("/", "-"),
          resolve(__dirname, p),
        ]),
      ),
    },
    assetsDir: "assets",
    cssCodeSplit: true,
  },
  server: { port: 3000, open: true },
  assetsInclude: ["**/*.pdf", "**/*.mp4", "**/*.vtt"],
  publicDir: "public",
  envPrefix: "VITE_",
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version || "1.0.0"),
  },
  optimizeDeps: { include: ["axios"] },
});
