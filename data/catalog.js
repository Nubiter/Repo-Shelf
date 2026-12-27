// Merges hand-picked categories (data/repos.js) with auto-discovered picks
// (data/discovered-repos.json statically, and optionally live from /api/discovered
// on Netlify Blobs).

import { ALL_PALETTE, CATEGORIES as BASE_CATEGORIES } from "./repos";
import discoveredData from "./discovered-repos.json";

const NEW_CATEGORY_THRESHOLD = 3;

const AUTO_PALETTES = [
  { deep: "#1b2128", stroke: "#7a95ad", pastel: "#adc6dc", ink: "#121318" },
  { deep: "#211f1a", stroke: "#a89872", pastel: "#d6c8a3", ink: "#121318" },
  { deep: "#1a2220", stroke: "#729e93", pastel: "#a3cfc4", ink: "#121318" },
  { deep: "#231c21", stroke: "#9e7792", pastel: "#cfa6c3", ink: "#121318" },
];

function titleCase(slug) {
  return String(slug || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function buildCatalog(rawDiscovered) {
  const categories = BASE_CATEGORIES.map((cat) => ({
    ...cat,
    subcategories: cat.subcategories.map((sub) => ({
      ...sub,
      repos: [...sub.repos],
    })),
  }));

  const seenSlugs = new Set();
  const catById = new Map();

  for (const cat of categories) {
    catById.set(cat.id, cat);
    for (const sub of cat.subcategories) {
      for (const repo of sub.repos) {
        seenSlugs.add(repo.slug.toLowerCase());
      }
    }
  }

  const discoveredList = Array.isArray(rawDiscovered?.repos) ? rawDiscovered.repos : [];
  const unmatchedBuckets = new Map();
  let autoCount = 0;

  for (const item of discoveredList) {
    if (!item?.slug || !item?.name || (item.score ?? 0) < 6.0) continue;
    const key = item.slug.toLowerCase();
    if (seenSlugs.has(key)) continue;

    const entry = {
      name: item.name,
      slug: item.slug,
      note: item.note || "Auto-discovered open-source repository.",
      use:
        item.use ||
        `Auto-discovered repository (${item.stars || "—"} stars${item.language ? ` · ${item.language}` : ""}). Check the GitHub README for setup and usage details.`,
      stars: item.stars || "—",
      auto: true,
      source: item.source || "auto",
    };

    if (item.category && catById.has(item.category)) {
      const cat = catById.get(item.category);
      let sub = cat.subcategories.find((s) => s.id === item.subcategory);
      if (!sub) sub = cat.subcategories[0];
      if (sub) {
        sub.repos.push(entry);
        seenSlugs.add(key);
        autoCount += 1;
        continue;
      }
    }

    if (item.proposedCategory) {
      const bucketKey = String(item.proposedCategory).toLowerCase().trim();
      if (!unmatchedBuckets.has(bucketKey)) unmatchedBuckets.set(bucketKey, []);
      unmatchedBuckets.get(bucketKey).push({ key, entry });
    }
  }

  // Auto-create a new category only when 3+ high-confidence repos share it
  let paletteIdx = 0;
  for (const [slug, items] of unmatchedBuckets.entries()) {
    if (items.length < NEW_CATEGORY_THRESHOLD) continue;
    const id = slug.replace(/[^a-z0-9-]+/g, "-");
    if (!id || catById.has(id)) continue;
    const pal = AUTO_PALETTES[paletteIdx % AUTO_PALETTES.length];
    paletteIdx += 1;

    const repos = [];
    for (const { key, entry } of items) {
      if (seenSlugs.has(key)) continue;
      seenSlugs.add(key);
      repos.push(entry);
      autoCount += 1;
    }

    if (repos.length >= NEW_CATEGORY_THRESHOLD) {
      const newCat = {
        id,
        name: titleCase(slug),
        ...pal,
        blurb: `Automatically grouped repositories for ${titleCase(slug).toLowerCase()}.`,
        autoCategory: true,
        subcategories: [{ id: "discovered", name: "Auto-discovered", repos }],
      };
      categories.push(newCat);
      catById.set(id, newCat);
    }
  }

  const totalCount = categories.reduce(
    (n, cat) => n + cat.subcategories.reduce((m, s) => m + s.repos.length, 0),
    0
  );

  const repoIndex = new Map();
  categories.forEach((cat) => {
    cat.subcategories.forEach((sub) => {
      sub.repos.forEach((repo) => {
        repoIndex.set(repo.slug, { ...repo, category: cat, subcategory: sub });
      });
    });
  });

  return {
    categories,
    autoCount,
    totalCount,
    repoIndex,
    updatedAt: rawDiscovered?.updatedAt || null,
  };
}

const initial = buildCatalog(discoveredData);

export { ALL_PALETTE };
export const CATEGORIES = initial.categories;
export const AUTO_COUNT = initial.autoCount;
export const TOTAL_COUNT = initial.totalCount;
export const REPO_INDEX = initial.repoIndex;
export const LAST_DISCOVERED_AT = initial.updatedAt;

export const CATEGORY_COUNT = (cat) =>
  cat.subcategories.reduce((n, s) => n + s.repos.length, 0);
