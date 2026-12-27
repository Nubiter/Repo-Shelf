#!/usr/bin/env node
/**
 * Local / GitHub Actions runner for the shared Repo Shelf open-internet discovery agent.
 * Uses the exact same sources & hybrid small brain as the Netlify Scheduled Function
 * (netlify/functions/discover.mjs).
 *
 * Usage:
 *   node scripts/discover-repos.mjs
 *   node scripts/discover-repos.mjs --dry-run
 *
 * Optional env:
 *   GEMINI_API_KEY=...  enables Gemini Flash-Lite small brain (falls back to rules if unset)
 *   GITHUB_TOKEN=...    raises GitHub API limit from 60/hr to 5,000/hr
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDiscoveryPipeline } from "../netlify/functions/lib/pipeline.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT, "data", "discovered-repos.json");
const DRY_RUN = process.argv.includes("--dry-run");

// Load .env.local / .env automatically so `npm run discover` picks up local secrets
for (const envFile of [".env.local", ".env"]) {
  const fullPath = path.join(ROOT, envFile);
  if (!fs.existsSync(fullPath)) continue;
  for (const line of fs.readFileSync(fullPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

function loadPrevious() {
  try {
    if (!fs.existsSync(OUTPUT_PATH)) return { repos: [], runCount: 0 };
    const raw = JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8"));
    return {
      repos: Array.isArray(raw?.repos) ? raw.repos : [],
      runCount: Number(raw?.runCount || 0),
    };
  } catch {
    return { repos: [], runCount: 0 };
  }
}

async function main() {
  const prev = loadPrevious();
  const report = await runDiscoveryPipeline({
    previousRepos: prev.repos,
    previousRunCount: prev.runCount,
  });

  console.log(`Mode: ${report.mode} | Run #${report.runCount}`);
  console.log("Sources:");
  for (const [name, stat] of Object.entries(report.sourceStats)) {
    console.log(`  - ${name}: ${stat.ok ? `${stat.count} links` : `skipped (${stat.error})`}`);
  }
  console.log(
    `\nNew this run: ${report.newCount} | Total live auto repos: ${report.totalAccepted} (pending new-category: ${report.pendingNewCategories.length}) | Promoted: [${report.promotedCategories.join(", ")}]`
  );
  console.log("Rejected:", report.rejectedSummary);
  if (report.newRepos.length) {
    console.log("\nNewly added repos:");
    for (const r of report.newRepos.slice(0, 15)) {
      const target = r.category ? `${r.category}/${r.subcategory}` : `NEW:${r.proposedCategory}`;
      console.log(`  + [${r.score}/10 | ${r.brain}] ${r.slug} (★ ${r.stars}) -> ${target}  [${r.source}]`);
    }
  } else {
    console.log("\nNo brand-new repos passed filters this run (re-run to advance to next GitHub Rising page).");
  }

  if (!DRY_RUN) {
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(report, null, 2) + "\n", "utf8");
    console.log(`\nWrote ${OUTPUT_PATH}`);
  } else {
    console.log("\n(dry-run: no file written)");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
