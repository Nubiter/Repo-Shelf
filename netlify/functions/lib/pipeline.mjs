// Shared discovery pipeline used by both:
//   - netlify/functions/discover.mjs (runs every 6h on Netlify -> Netlify Blobs)
//   - scripts/discover-repos.mjs (runs locally or in GitHub Actions -> data/discovered-repos.json)

import { CATEGORIES, REPO_INDEX } from "../../../data/repos.js";
import { collectAllCandidates, fetchWithTimeout, ghHeaders } from "./sources.mjs";
import { evaluateRepo, passesHardRules } from "./brain.mjs";

const NEW_CATEGORY_THRESHOLD = 3;

function formatStars(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export async function runDiscoveryPipeline({
  previousRepos = [],
  previousRunCount = 0,
  minStars = Number(process.env.MIN_STARS || 20),
  minAutoScore = Number(process.env.MIN_AUTO_SCORE || 6.0),
  maxAutoRepos = Number(process.env.MAX_AUTO_REPOS || 80),
  maxVerify = Number(process.env.MAX_VERIFY || (process.env.GITHUB_TOKEN ? 60 : 25)),
  maxBrainCalls = Number(process.env.MAX_BRAIN_CALLS || 12),
} = {}) {
  const existing = new Set([...REPO_INDEX.keys()].map((s) => s.toLowerCase()));
  const { candidates, sourceStats } = await collectAllCandidates(existing);

  const acceptedMap = new Map();
  const prevBySlug = new Map(
    previousRepos.filter((p) => p?.slug).map((p) => [p.slug.toLowerCase(), p])
  );
  const newThisRun = [];
  const rejected = {};
  let apiCalls = 0;
  let rateLimited = false;
  let brainCalls = 0;
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);

  for (const c of candidates) {
    const slugKey = c.slug.toLowerCase();
    // Skip re-checking repos already accepted in previous runs so budget goes to fresh finds
    if (prevBySlug.has(slugKey)) continue;

    let repo = c.preloaded || null;
    if (!repo) {
      if (rateLimited || apiCalls >= maxVerify) continue;
      apiCalls += 1;
      try {
        const res = await fetchWithTimeout(`https://api.github.com/repos/${c.slug}`, ghHeaders(), 6000);
        repo = await res.json();
      } catch (err) {
        if (String(err?.message || "").includes("403") || String(err?.message || "").includes("429")) {
          rateLimited = true;
          rejected["rate-limited"] = (rejected["rate-limited"] || 0) + 1;
        } else {
          rejected["fetch-failed"] = (rejected["fetch-failed"] || 0) + 1;
        }
        continue;
      }
    }

    const check = passesHardRules(repo, { minStars });
    if (!check.ok) {
      rejected[check.reason] = (rejected[check.reason] || 0) + 1;
      continue;
    }

    const useLLM = hasGemini && brainCalls < maxBrainCalls;
    if (useLLM) brainCalls += 1;
    const verdict = await evaluateRepo(repo, c, { useLLM });

    if (!verdict.keep || verdict.score < minAutoScore) {
      rejected[verdict.keep ? "below-score-threshold" : "brain-rejected"] =
        (rejected[verdict.keep ? "below-score-threshold" : "brain-rejected"] || 0) + 1;
      continue;
    }

    const entry = {
      name: repo.name,
      slug: repo.full_name,
      note: verdict.note,
      use: verdict.use,
      stars: formatStars(repo.stargazers_count),
      starsRaw: repo.stargazers_count,
      language: repo.language || null,
      url: repo.html_url,
      score: verdict.score,
      brain: verdict.brain,
      source: c.sources.join(","),
      category: verdict.category,
      subcategory: verdict.subcategory,
      proposedCategory: verdict.proposedCategory,
      discoveredAt: new Date().toISOString(),
    };
    acceptedMap.set(entry.slug.toLowerCase(), entry);
    newThisRun.push(entry);
  }

  // Keep fresh high-confidence previous entries so transient rate limits never wipe the shelf
  const cutoffMs = Date.now() - 30 * 86400000;
  for (const prev of previousRepos) {
    if (!prev?.slug) continue;
    const key = prev.slug.toLowerCase();
    if (existing.has(key) || acceptedMap.has(key)) continue;
    const ageOk = prev.discoveredAt && new Date(prev.discoveredAt).getTime() >= cutoffMs;
    if (!ageOk || (prev.score || 0) < minAutoScore) continue;
    acceptedMap.set(key, { ...prev, brain: prev.brain || "rules" });
  }

  const allAccepted = [...acceptedMap.values()].sort(
    (a, b) => b.score - a.score || (b.starsRaw || 0) - (a.starsRaw || 0)
  );

  // Promote new categories automatically once 3+ high-confidence repos share them
  const proposedCounts = {};
  for (const r of allAccepted) {
    if (!r.category && r.proposedCategory) {
      proposedCounts[r.proposedCategory] = (proposedCounts[r.proposedCategory] || 0) + 1;
    }
  }
  const promotedCategories = Object.entries(proposedCounts)
    .filter(([, count]) => count >= NEW_CATEGORY_THRESHOLD)
    .map(([slug]) => slug);

  const liveAccepted = allAccepted
    .filter((r) => r.category || (r.proposedCategory && promotedCategories.includes(r.proposedCategory)))
    .slice(0, maxAutoRepos);

  const pendingNewCategories = allAccepted
    .filter((r) => !r.category && r.proposedCategory && !promotedCategories.includes(r.proposedCategory))
    .slice(0, 20);

  return {
    updatedAt: new Date().toISOString(),
    runCount: previousRunCount + 1,
    mode: hasGemini ? `popularity+gemini` : "popularity-open-web",
    curatedCount: existing.size,
    categoriesCount: CATEGORIES.length,
    minScore: minAutoScore,
    maxAutoRepos,
    newCount: newThisRun.length,
    newRepos: newThisRun.map((r) => ({ slug: r.slug, name: r.name, stars: r.stars, score: r.score, brain: r.brain, category: r.category, subcategory: r.subcategory, proposedCategory: r.proposedCategory, source: r.source })),
    totalAccepted: liveAccepted.length,
    promotedCategories,
    sourceStats,
    rejectedSummary: rejected,
    repos: liveAccepted,
    pendingNewCategories,
  };
}
