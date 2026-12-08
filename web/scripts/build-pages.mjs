import { execFileSync } from "node:child_process";
import { existsSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

// Builds the static GitHub Pages demo. GitHub Pages cannot run the local PDF
// upload API, so app/api is moved aside for the export build and restored
// afterwards. Receipts and PDF previews still work from seeded/sample files.

const root = process.cwd();
const apiDir = path.join(root, "app", "api");
const backupDir = path.join(root, ".pages-api-backup");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");

process.env.GITHUB_PAGES = "true";
process.env.NEXT_PUBLIC_STATIC_DEMO = "true";

if (existsSync(backupDir)) {
  rmSync(backupDir, { recursive: true, force: true });
}

if (existsSync(apiDir)) {
  renameSync(apiDir, backupDir);
}

try {
  execFileSync(process.execPath, [nextBin, "build"], {
    stdio: "inherit",
    env: process.env,
  });
} finally {
  if (existsSync(backupDir)) {
    renameSync(backupDir, apiDir);
  }
}
