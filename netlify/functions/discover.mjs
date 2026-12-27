// Netlify Scheduled Function: crawls open-internet blogs, RSS feeds, social media,
// and GitHub Trending every 6 hours, runs the hybrid small brain (Gemini Flash-Lite
// when GEMINI_API_KEY is configured, dynamic rule-based fallback otherwise), and saves
// the curated auto-discovered queue to Netlify Blobs.

import { getStore } from "@netlify/blobs";
import { runDiscoveryPipeline } from "./lib/pipeline.mjs";

const STORE_NAME = "repo-shelf";
const BLOB_KEY = "discovered";

export const config = {
  schedule: "0 */6 * * *",
};

export default async function handler() {
  const store = getStore(STORE_NAME);

  let previousRepos = [];
  let previousRunCount = 0;
  try {
    const existing = await store.get(BLOB_KEY, { type: "json" });
    if (Array.isArray(existing?.repos)) previousRepos = existing.repos;
    previousRunCount = Number(existing?.runCount || 0);
  } catch {
    previousRepos = [];
  }

  const report = await runDiscoveryPipeline({
    previousRepos,
    previousRunCount,
    maxVerify: Number(process.env.MAX_VERIFY || (process.env.GITHUB_TOKEN ? 45 : 20)),
    maxBrainCalls: Number(process.env.MAX_BRAIN_CALLS || 10),
  });

  await store.setJSON(BLOB_KEY, report);

  return new Response(
    JSON.stringify({
      ok: true,
      mode: report.mode,
      totalAccepted: report.totalAccepted,
      promotedCategories: report.promotedCategories,
      updatedAt: report.updatedAt,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}
