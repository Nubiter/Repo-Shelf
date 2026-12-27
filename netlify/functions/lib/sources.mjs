// Popularity-first open-internet collectors.
// Prioritizes real human discussion & cross-platform buzz (Hacker News points+comments,
// Lobsters, Dev.to article bodies, engineering blogs, Mastodon RSS, GitHub Trending)
// rather than raw GitHub star counts.

const UA = "repo-shelf-agent/2.0 (+https://github.com)";
const FETCH_TIMEOUT_MS = 8000;

const SKIP_OWNERS = new Set([
  "sponsors", "topics", "features", "explore", "settings", "orgs", "marketplace",
  "apps", "trending", "collections", "events", "login", "signup", "about",
  "pricing", "enterprise", "site", "notifications", "security", "customer-stories",
]);

/* Open RSS/Atom feeds from blogs, newsletters, and federated social media (no auth walls) */
const RSS_FEEDS = [
  { name: "hn-show", url: "https://hnrss.org/show?points=20" },
  { name: "hn-front", url: "https://hnrss.org/frontpage?points=60" },
  { name: "changelog", url: "https://changelog.com/feed" },
  { name: "github-blog", url: "https://github.blog/feed/" },
  { name: "slashdot-dev", url: "https://rss.slashdot.org/Slashdot/slashdotDevelopers" },
  { name: "fosstodon-opensource", url: "https://fosstodon.org/tags/opensource.rss" },
  { name: "mastodon-github", url: "https://mastodon.social/tags/github.rss" },
];

export function ghHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": UA,
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchWithTimeout(url, headers = { "User-Agent": UA }, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export function extractSlugs(text) {
  const found = [];
  const re = /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/g;
  let m;
  while ((m = re.exec(text || "")) !== null) {
    const owner = m[1];
    const repo = m[2].replace(/\.git$/i, "").replace(/[.,);!?'"`\]}>/&]+$/, "");
    if (!owner || !repo) continue;
    const ownerLow = owner.toLowerCase();
    const repoLow = repo.toLowerCase();
    if (SKIP_OWNERS.has(ownerLow)) continue;
    if (["trending", "topics", "issues", "pull", "releases", "blob", "tree"].includes(repoLow)) continue;
    if (owner.length > 39 || repo.length > 100) continue;
    found.push(`${owner}/${repo}`);
  }
  return found;
}

/* Hacker News: real engagement = points + discussion comments */
async function collectHackerNews() {
  const out = [];
  const res = await fetchWithTimeout(
    "https://hn.algolia.com/api/v1/search_by_date?query=github.com&tags=story&numericFilters=points>=20&hitsPerPage=50"
  );
  const data = await res.json();
  for (const hit of data.hits || []) {
    const points = hit.points || 0;
    const comments = hit.num_comments || 0;
    const buzz = points + comments * 1.5;
    for (const slug of extractSlugs(`${hit.url || ""} ${hit.story_text || ""}`)) {
      out.push({ slug, source: "hacker-news", signal: buzz, points, comments });
    }
  }
  return out;
}

/* Lobsters: hottest + newest tech discussions */
async function collectLobsters() {
  const out = [];
  for (const feed of ["hottest.json", "newest.json"]) {
    try {
      const res = await fetchWithTimeout(`https://lobste.rs/${feed}`);
      const posts = await res.json();
      for (const post of posts || []) {
        const buzz = (post.score || 0) * 4 + (post.comment_count || 0) * 3;
        for (const slug of extractSlugs(`${post.url || ""} ${post.description || ""}`)) {
          out.push({ slug, source: "lobsters", signal: buzz, points: post.score || 0, comments: post.comment_count || 0 });
        }
      }
    } catch {
      // Keep going if one feed fails
    }
  }
  return out;
}

/* Dev.to: read full body_markdown of top articles so real repo links are actually extracted */
async function collectDevTo() {
  const out = [];
  const res = await fetchWithTimeout("https://dev.to/api/articles?tag=opensource&top=7&per_page=15");
  const articles = await res.json();
  const topArticles = (articles || []).slice(0, 8);

  const bodies = await Promise.allSettled(
    topArticles.map((art) =>
      fetchWithTimeout(`https://dev.to/api/articles/${art.id}`, { "User-Agent": UA }, 6000).then((r) => r.json())
    )
  );

  topArticles.forEach((art, idx) => {
    const detail = bodies[idx]?.status === "fulfilled" ? bodies[idx].value : null;
    const text = `${art.title || ""} ${art.description || ""} ${art.canonical_url || ""} ${detail?.body_markdown || ""}`;
    const reactions = art.public_reactions_count || 0;
    const comments = art.comments_count || 0;
    const buzz = reactions * 2 + comments * 4;
    const unique = new Set(extractSlugs(text));
    for (const slug of unique) {
      out.push({ slug, source: "dev.to", signal: buzz, points: reactions, comments });
    }
  });

  return out;
}

async function collectRssFeed(feed) {
  const out = [];
  const res = await fetchWithTimeout(feed.url, {
    "User-Agent": UA,
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
  });
  const xml = await res.text();
  // Deduplicate repeated mentions inside the same RSS feed
  const unique = new Set(extractSlugs(xml));
  for (const slug of unique) {
    out.push({ slug, source: `blog:${feed.name}`, signal: 45 });
  }
  return out;
}

function parseCompactNumber(str) {
  const clean = String(str || "").replace(/,/g, "").trim();
  const n = Number(clean);
  return Number.isFinite(n) ? n : 0;
}

/* GitHub Trending: captures "stars gained today/this week" momentum directly (zero REST API quota!) */
async function collectGitHubTrending(since = "daily") {
  const out = [];
  const res = await fetchWithTimeout(`https://github.com/trending?since=${since}`);
  const html = await res.text();
  const articles = html.match(/<article class="Box-row"[\s\S]*?<\/article>/g) || [];
  for (const block of articles) {
    const linkMatch = block.match(/<h2[^>]*>[\s\S]*?<a[^>]*href="\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)"/);
    if (!linkMatch) continue;
    const slug = linkMatch[1].replace(/\/$/, "");
    const owner = slug.split("/")[0]?.toLowerCase();
    if (!owner || SKIP_OWNERS.has(owner)) continue;

    const descMatch = block.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    const description = descMatch
      ? descMatch[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim()
      : "";
    const langMatch = block.match(/itemprop="programmingLanguage">([^<]+)</);
    const language = langMatch ? langMatch[1].trim() : null;
    const starsMatch = block.match(/href="\/[^"]+\/stargazers"[^>]*>([\s\S]*?)<\/a>/);
    const stargazers_count = starsMatch ? parseCompactNumber(starsMatch[1].replace(/<[^>]+>/g, "")) : 0;
    const gainedMatch = block.match(/([\d,]+)\s+stars\s+(?:today|this week|this month)/i);
    const gained = gainedMatch ? parseCompactNumber(gainedMatch[1]) : 0;

    out.push({
      slug,
      source: `github-trending:${since}`,
      signal: Math.min(250, 60 + Math.round(gained / 5)),
      trendingGained: gained,
      preloaded: {
        full_name: slug,
        name: slug.split("/")[1] || slug,
        description,
        stargazers_count,
        language,
        html_url: `https://github.com/${slug}`,
        topics: [],
        archived: false,
        fork: false,
        disabled: false,
        private: false,
        created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
        pushed_at: new Date().toISOString(),
      },
    });
  }
  return out;
}

export async function collectAllCandidates(existingSlugs) {
  const jobs = [
    { name: "hacker-news", run: collectHackerNews },
    { name: "lobsters", run: collectLobsters },
    { name: "dev.to", run: collectDevTo },
    { name: "github-trending:daily", run: () => collectGitHubTrending("daily") },
    { name: "github-trending:weekly", run: () => collectGitHubTrending("weekly") },
    ...RSS_FEEDS.map((f) => ({ name: `blog:${f.name}`, run: () => collectRssFeed(f) })),
  ];

  const settled = await Promise.allSettled(jobs.map((j) => j.run()));
  const sourceStats = {};
  const merged = new Map();

  settled.forEach((result, i) => {
    const name = jobs[i].name;
    if (result.status !== "fulfilled") {
      sourceStats[name] = { ok: false, error: result.reason?.message || "failed" };
      return;
    }
    const items = result.value || [];
    sourceStats[name] = { ok: true, count: items.length };
    for (const item of items) {
      const key = item.slug.toLowerCase();
      if (existingSlugs.has(key)) continue;
      const prev = merged.get(key);
      if (!prev) {
        merged.set(key, {
          slug: item.slug,
          sources: [item.source],
          mentions: 1,
          signal: item.signal || 0,
          points: item.points || 0,
          comments: item.comments || 0,
          trendingGained: item.trendingGained || 0,
          preloaded: item.preloaded || null,
        });
      } else {
        if (!prev.sources.includes(item.source)) {
          prev.sources.push(item.source);
          prev.mentions = prev.sources.length;
        }
        prev.signal = (prev.signal || 0) + (item.signal || 0) * 0.5;
        prev.points = Math.max(prev.points || 0, item.points || 0);
        prev.comments = Math.max(prev.comments || 0, item.comments || 0);
        prev.trendingGained = Math.max(prev.trendingGained || 0, item.trendingGained || 0);
        if (!prev.preloaded && item.preloaded) prev.preloaded = item.preloaded;
      }
    }
  });

  // Sort strictly by real-world popularity: cross-platform mentions first, then discussion buzz
  const ranked = [...merged.values()].sort(
    (a, b) => b.mentions - a.mentions || (b.signal || 0) - (a.signal || 0)
  );

  return { candidates: ranked, sourceStats };
}
