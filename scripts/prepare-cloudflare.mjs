import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const cloudflareDir = path.join(rootDir, ".cloudflare");
const assetsDir = path.join(cloudflareDir, "assets");
const nextDir = path.join(rootDir, ".next");
const publicDir = path.join(rootDir, "public");

console.log("Preparing Cloudflare deployment assets and worker entry point...");

// 1. Ensure .cloudflare/assets directory exists
if (fs.existsSync(assetsDir)) {
  fs.rmSync(assetsDir, { recursive: true, force: true });
}
fs.mkdirSync(assetsDir, { recursive: true });

// Helper to recursively copy directory contents
function copyDir(src, dest) {
  if (!fs.existsSync(src)) return 0;
  let count = 0;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      count += copyDir(srcPath, destPath);
    } else if (!entry.name.endsWith(".map")) {
      fs.copyFileSync(srcPath, destPath);
      count++;
    }
  }
  return count;
}

// 2. Copy public directory assets (images, icons, robots, etc.)
let publicCount = copyDir(publicDir, assetsDir);
console.log(`Copied ${publicCount} static assets from public/`);

// 3. Copy Next.js client static bundles (.next/static -> .cloudflare/assets/_next/static)
const nextStaticSrc = path.join(nextDir, "static");
const nextStaticDest = path.join(assetsDir, "_next", "static");
let staticCount = copyDir(nextStaticSrc, nextStaticDest);
console.log(`Copied ${staticCount} client chunks from .next/static/`);

// 4. Copy pre-rendered HTML and RSC pages from .next/server/app
const nextAppSrc = path.join(nextDir, "server", "app");
let htmlCount = 0;
let rscCount = 0;

function copyAppRoutes(src, dest) {
  if (!fs.existsSync(src)) return;
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      // Skip api directory from assets folder (handled dynamically by worker.js)
      if (entry.name === "api") continue;
      copyAppRoutes(srcPath, destPath);
    } else if (entry.name.endsWith(".html")) {
      fs.mkdirSync(dest, { recursive: true });
      fs.copyFileSync(srcPath, destPath);

      // Also copy page.html to page/index.html so both trailing-slash and non-trailing-slash resolve
      if (entry.name !== "index.html" && entry.name !== "_not-found.html") {
        const pageSlug = entry.name.replace(/\.html$/, "");
        const folderIndex = path.join(dest, pageSlug, "index.html");
        fs.mkdirSync(path.dirname(folderIndex), { recursive: true });
        fs.copyFileSync(srcPath, folderIndex);
      } else if (entry.name === "_not-found.html") {
        // Provide standard 404.html fallback
        fs.copyFileSync(srcPath, path.join(assetsDir, "404.html"));
      }
      htmlCount++;
    } else if (entry.name.endsWith(".rsc")) {
      fs.mkdirSync(dest, { recursive: true });
      fs.copyFileSync(srcPath, destPath);
      rscCount++;
    } else if (entry.name.endsWith(".body")) {
      const cleanName = entry.name.replace(/\.body$/, "");
      const cleanDest = path.join(dest, cleanName);
      fs.mkdirSync(dest, { recursive: true });
      fs.copyFileSync(srcPath, cleanDest);
    }
  }
}

copyAppRoutes(nextAppSrc, assetsDir);
console.log(`Copied ${htmlCount} pre-rendered HTML pages and ${rscCount} RSC payloads from .next/server/app/`);

// 5. Bundle src/worker.ts -> worker.js using Bun
const workerSrc = path.join(rootDir, "src", "worker.ts");
const workerDest = path.join(rootDir, "worker.js");

console.log(`Compiling Cloudflare Worker entry point (${workerSrc} -> ${workerDest})...`);
execSync(
  `bun build --target=node --format=esm --minify --outfile="${workerDest}" "${workerSrc}"`,
  { stdio: "inherit" }
);

if (!fs.existsSync(workerDest)) {
  throw new Error(`Worker entry point was not created at ${workerDest}`);
}

const workerStat = fs.statSync(workerDest);
console.log(`Verified worker entry point: ${workerDest} (${(workerStat.size / 1024).toFixed(1)} KB)`);
console.log("Cloudflare deployment preparation complete.");
