import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { ALL_PALETTE, CATEGORIES } from "../../../data/repos";
import discoveredData from "../../../data/discovered-repos.json";

const REPOS_PATH = path.join(process.cwd(), "data", "repos.js");

function hasValidKey(req) {
  const secret = process.env.NUBITER_SECRET;
  if (!secret) return true;
  const supplied = req.headers.get("x-nubiter-key") || "";
  const a = Buffer.from(supplied, "utf8");
  const b = Buffer.from(secret, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function canWrite(req) {
  const secret = process.env.NUBITER_SECRET;
  if (secret) {
    return hasValidKey(req);
  }
  return process.env.NODE_ENV === "development";
}

function serializeReposFile(categories) {
  return `// Curated repository catalog for Repo Shelf (managed via /nubiter).

export const ALL_PALETTE = ${JSON.stringify(ALL_PALETTE, null, 2)};

export const CATEGORIES = ${JSON.stringify(categories, null, 2)};

export const CATEGORY_COUNT = (cat) =>
  cat.subcategories.reduce((n, s) => n + s.repos.length, 0);

export const TOTAL_COUNT = CATEGORIES.reduce((n, cat) => n + CATEGORY_COUNT(cat), 0);

export const REPO_INDEX = new Map();
CATEGORIES.forEach((cat) => {
  cat.subcategories.forEach((sub) => {
    sub.repos.forEach((repo) => {
      REPO_INDEX.set(repo.slug, { ...repo, category: cat, subcategory: sub });
    });
  });
});
`;
}

function validateCategories(categories) {
  if (!Array.isArray(categories) || categories.length === 0) {
    return "CATEGORIES must be a non-empty array.";
  }
  const catIds = new Set();
  const slugs = new Set();

  for (const cat of categories) {
    if (!cat?.id || !cat?.name) return "Every category needs an id and name.";
    if (catIds.has(cat.id)) return `Duplicate category id: ${cat.id}`;
    catIds.add(cat.id);
    if (!Array.isArray(cat.subcategories)) return `Category "${cat.name}" needs a subcategories array.`;

    const subIds = new Set();
    for (const sub of cat.subcategories) {
      if (!sub?.id || !sub?.name) return `Every subcategory in "${cat.name}" needs an id and name.`;
      if (subIds.has(sub.id)) return `Duplicate subcategory id "${sub.id}" in "${cat.name}".`;
      subIds.add(sub.id);
      if (!Array.isArray(sub.repos)) return `Subcategory "${sub.name}" needs a repos array.`;

      for (const repo of sub.repos) {
        if (!repo?.name || !repo?.slug) return `Every repo in "${sub.name}" needs a name and slug (owner/repo).`;
        const key = String(repo.slug).toLowerCase();
        if (slugs.has(key)) return `Duplicate repo slug: ${repo.slug}`;
        slugs.add(key);
      }
    }
  }
  return null;
}

function sanitizeCategories(categories) {
  return categories.map((cat) => ({
    id: String(cat.id).trim(),
    name: String(cat.name).trim(),
    deep: String(cat.deep || "#1a1f2b").trim(),
    stroke: String(cat.stroke || "#6f7ea3").trim(),
    pastel: String(cat.pastel || "#a8b8dc").trim(),
    ink: String(cat.ink || "#121318").trim(),
    blurb: String(cat.blurb || "").trim(),
    subcategories: cat.subcategories.map((sub) => ({
      id: String(sub.id).trim(),
      name: String(sub.name).trim(),
      repos: sub.repos.map((r) => ({
        name: String(r.name).trim(),
        slug: String(r.slug).trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/i, "").replace(/\/$/, ""),
        note: String(r.note || "").trim(),
        stars: String(r.stars || "—").trim(),
        use: String(r.use || "").trim(),
      })),
    })),
  }));
}

export async function GET(req) {
  const requiresKey = Boolean(process.env.NUBITER_SECRET);
  if (requiresKey && !hasValidKey(req)) {
    return NextResponse.json(
      { locked: true, requiresKey: true },
      { status: 401 }
    );
  }
  return NextResponse.json({
    locked: false,
    categories: CATEGORIES,
    discovered: Array.isArray(discoveredData?.repos) ? discoveredData.repos : [],
    requiresKey,
    writableLocally: process.env.NODE_ENV === "development",
  });
}

export async function POST(req) {
  if (!canWrite(req)) {
    return NextResponse.json(
      {
        error: process.env.NUBITER_SECRET
          ? "Invalid or missing admin key."
          : "Direct file saving is only enabled in local development. Use Export repos.js in production.",
      },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawCategories = body?.categories;
  const err = validateCategories(rawCategories);
  if (err) {
    return NextResponse.json({ error: err }, { status: 400 });
  }

  const clean = sanitizeCategories(rawCategories);
  const content = serializeReposFile(clean);

  try {
    fs.writeFileSync(REPOS_PATH, content, "utf8");
    return NextResponse.json({
      ok: true,
      categories: clean,
      savedAt: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json(
      { error: `Could not write data/repos.js: ${e.message}` },
      { status: 500 }
    );
  }
}
