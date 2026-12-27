"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const PALETTE_PRESETS = [
  { label: "Periwinkle", deep: "#1a1f2b", stroke: "#6f7ea3", pastel: "#a8b8dc", ink: "#121318" },
  { label: "Amber", deep: "#232018", stroke: "#b89c5a", pastel: "#e6c87a", ink: "#121318" },
  { label: "Mint", deep: "#17221c", stroke: "#6da17e", pastel: "#9fd0ad", ink: "#121318" },
  { label: "Peach", deep: "#241d17", stroke: "#b8825e", pastel: "#e6a982", ink: "#121318" },
  { label: "Rose", deep: "#24191e", stroke: "#b07284", pastel: "#e09bae", ink: "#121318" },
  { label: "Coral", deep: "#241a18", stroke: "#ae6f62", pastel: "#dc9384", ink: "#121318" },
  { label: "Lavender", deep: "#1e1b27", stroke: "#8d79b5", pastel: "#bba8e2", ink: "#121318" },
  { label: "Teal", deep: "#172222", stroke: "#679693", pastel: "#9bc8c4", ink: "#121318" },
  { label: "Clay", deep: "#251a19", stroke: "#a66d66", pastel: "#d9a19a", ink: "#121318" },
  { label: "Olive", deep: "#1e2218", stroke: "#8c996b", pastel: "#c2cfa0", ink: "#121318" },
  { label: "Orchid", deep: "#211b24", stroke: "#94729f", pastel: "#c9a8d4", ink: "#121318" },
  { label: "Sky", deep: "#171f27", stroke: "#6486a6", pastel: "#98b9d9", ink: "#121318" },
];

function slugify(str) {
  return String(str || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatStars(n) {
  if (typeof n !== "number" || Number.isNaN(n)) return "—";
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function cleanSlug(input) {
  return String(input || "")
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/$/, "");
}

function buildExportSource(categories) {
  return `// Curated repository catalog for Repo Shelf (managed via /nubiter).

export const ALL_PALETTE = {
  id: "all",
  name: "All repositories",
  deep: "#1a1f2b",
  stroke: "#6f7ea3",
  pastel: "#a8b8dc",
  ink: "#121318",
};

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

export default function NubiterClient() {
  const [categories, setCategories] = useState([]);
  const [discovered, setDiscovered] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState("");
  const [tab, setTab] = useState("catalog"); // catalog | queue
  const [search, setSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState({ kind: "", text: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adminKey, setAdminKey] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [locked, setLocked] = useState(true);
  const [unlockError, setUnlockError] = useState("");
  const [requiresKey, setRequiresKey] = useState(false);
  const [writableLocally, setWritableLocally] = useState(true);

  // Forms
  const [newCat, setNewCat] = useState({ name: "", id: "", blurb: "", preset: 0 });
  const [newSubName, setNewSubName] = useState("");
  const [repoForm, setRepoForm] = useState({
    editingSlug: null,
    originCatId: "",
    originSubId: "",
    catId: "",
    subId: "",
    name: "",
    slug: "",
    note: "",
    stars: "",
    use: "",
  });
  const [fetchingGh, setFetchingGh] = useState(false);

  async function loadCatalog(key = "") {
    setLoading(true);
    setUnlockError("");
    try {
      const headers = key ? { "x-nubiter-key": key } : {};
      const res = await fetch("/api/nubiter", { headers, cache: "no-store" });
      const data = await res.json();
      if (res.status === 401 || data?.locked) {
        setRequiresKey(true);
        setLocked(true);
        setCategories([]);
        if (key) {
          setUnlockError("Wrong password.");
          try { window.sessionStorage.removeItem("nubiter:key"); } catch {}
        }
        return;
      }
      const cats = Array.isArray(data?.categories) ? data.categories : [];
      setCategories(cats);
      setDiscovered(Array.isArray(data?.discovered) ? data.discovered : []);
      setRequiresKey(Boolean(data?.requiresKey));
      setWritableLocally(Boolean(data?.writableLocally));
      setAdminKey(key);
      setLocked(false);
      if (key) {
        try { window.sessionStorage.setItem("nubiter:key", key); } catch {}
      }
      if (cats[0]) {
        setSelectedCatId(cats[0].id);
        setRepoForm((f) => ({
          ...f,
          catId: cats[0].id,
          subId: cats[0].subcategories[0]?.id || "",
        }));
      }
    } catch {
      setStatus({ kind: "error", text: "Failed to load catalog from /api/nubiter." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let saved = "";
    try { saved = window.sessionStorage.getItem("nubiter:key") || ""; } catch {}
    loadCatalog(saved);
  }, []);

  function handleUnlock(e) {
    e.preventDefault();
    const k = keyInput.trim();
    if (!k) return setUnlockError("Enter the password.");
    loadCatalog(k);
  }

  function handleLock() {
    try { window.sessionStorage.removeItem("nubiter:key"); } catch {}
    setAdminKey("");
    setKeyInput("");
    setCategories([]);
    setLocked(true);
    setDirty(false);
    setStatus({ kind: "", text: "" });
  }

  const selectedCat = useMemo(
    () => categories.find((c) => c.id === selectedCatId) || categories[0] || null,
    [categories, selectedCatId]
  );

  const formCat = useMemo(
    () => categories.find((c) => c.id === repoForm.catId) || null,
    [categories, repoForm.catId]
  );

  const totalRepos = useMemo(
    () => categories.reduce((n, c) => n + c.subcategories.reduce((m, s) => m + s.repos.length, 0), 0),
    [categories]
  );

  const curatedSlugs = useMemo(() => {
    const s = new Set();
    for (const c of categories) {
      for (const sub of c.subcategories) {
        for (const r of sub.repos) s.add(r.slug.toLowerCase());
      }
    }
    return s;
  }, [categories]);

  function flash(kind, text) {
    setStatus({ kind, text });
  }

  function mutateCategories(fn) {
    setCategories((prev) => fn(structuredClone(prev)));
    setDirty(true);
  }

  async function saveToDisk() {
    setSaving(true);
    setStatus({ kind: "", text: "" });
    try {
      const headers = { "Content-Type": "application/json" };
      if (adminKey.trim()) headers["x-nubiter-key"] = adminKey.trim();
      const res = await fetch("/api/nubiter", {
        method: "POST",
        headers,
        body: JSON.stringify({ categories }),
      });
      const data = await res.json();
      if (!res.ok) {
        flash("error", data?.error || `Save failed (${res.status})`);
        return;
      }
      setCategories(data.categories);
      setDirty(false);
      flash("ok", "Saved directly to data/repos.js. Repo Shelf updates automatically.");
    } catch (e) {
      flash("error", e.message || "Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  function exportFile() {
    const blob = new Blob([buildExportSource(categories)], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "repos.js";
    a.click();
    URL.revokeObjectURL(url);
    flash("ok", "Downloaded repos.js — drop it into data/repos.js to publish.");
  }

  function addCategory(e) {
    e.preventDefault();
    const name = newCat.name.trim();
    const id = slugify(newCat.id || name);
    if (!name || !id) return flash("error", "Enter a category name.");
    if (categories.some((c) => c.id === id)) return flash("error", `Category id "${id}" already exists.`);
    const pal = PALETTE_PRESETS[newCat.preset % PALETTE_PRESETS.length];
    const created = {
      id,
      name,
      deep: pal.deep,
      stroke: pal.stroke,
      pastel: pal.pastel,
      ink: pal.ink,
      blurb: newCat.blurb.trim() || `Curated repositories for ${name}.`,
      subcategories: [{ id: "general", name: "General", repos: [] }],
    };
    mutateCategories((draft) => {
      draft.push(created);
      return draft;
    });
    setSelectedCatId(id);
    setRepoForm((f) => ({ ...f, catId: id, subId: "general" }));
    setNewCat({ name: "", id: "", blurb: "", preset: (newCat.preset + 1) % PALETTE_PRESETS.length });
    flash("ok", `Added category "${name}". Remember to Save Changes.`);
  }

  function updateSelectedCat(patch) {
    if (!selectedCat) return;
    mutateCategories((draft) => {
      const cat = draft.find((c) => c.id === selectedCat.id);
      if (cat) Object.assign(cat, patch);
      return draft;
    });
  }

  function moveCategory(catId, dir) {
    mutateCategories((draft) => {
      const idx = draft.findIndex((c) => c.id === catId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= draft.length) return draft;
      const [item] = draft.splice(idx, 1);
      draft.splice(target, 0, item);
      return draft;
    });
  }

  function deleteCategory(catId) {
    const cat = categories.find((c) => c.id === catId);
    if (!cat) return;
    const count = cat.subcategories.reduce((m, s) => m + s.repos.length, 0);
    if (!window.confirm(`Delete category "${cat.name}" and its ${count} repos?`)) return;
    mutateCategories((draft) => draft.filter((c) => c.id !== catId));
    const fallback = categories.find((c) => c.id !== catId);
    setSelectedCatId(fallback?.id || "");
    flash("ok", `Deleted category "${cat.name}".`);
  }

  function addSubcategory(e) {
    e.preventDefault();
    if (!selectedCat) return;
    const name = newSubName.trim();
    const id = slugify(name);
    if (!name || !id) return;
    if (selectedCat.subcategories.some((s) => s.id === id)) {
      return flash("error", `Subcategory "${name}" already exists in ${selectedCat.name}.`);
    }
    mutateCategories((draft) => {
      const cat = draft.find((c) => c.id === selectedCat.id);
      cat?.subcategories.push({ id, name, repos: [] });
      return draft;
    });
    setNewSubName("");
    setRepoForm((f) => ({ ...f, catId: selectedCat.id, subId: id }));
    flash("ok", `Added subcategory "${name}".`);
  }

  function renameSubcategory(subId, nextName) {
    if (!selectedCat) return;
    mutateCategories((draft) => {
      const cat = draft.find((c) => c.id === selectedCat.id);
      const sub = cat?.subcategories.find((s) => s.id === subId);
      if (sub) sub.name = nextName;
      return draft;
    });
  }

  function deleteSubcategory(subId) {
    if (!selectedCat) return;
    const sub = selectedCat.subcategories.find((s) => s.id === subId);
    if (!sub) return;
    if (!window.confirm(`Delete subcategory "${sub.name}" and its ${sub.repos.length} repos?`)) return;
    mutateCategories((draft) => {
      const cat = draft.find((c) => c.id === selectedCat.id);
      if (cat) cat.subcategories = cat.subcategories.filter((s) => s.id !== subId);
      return draft;
    });
    flash("ok", `Deleted subcategory "${sub.name}".`);
  }

  function resetRepoForm(catId = selectedCat?.id || "", subId = selectedCat?.subcategories[0]?.id || "") {
    setRepoForm({
      editingSlug: null,
      originCatId: "",
      originSubId: "",
      catId,
      subId,
      name: "",
      slug: "",
      note: "",
      stars: "",
      use: "",
    });
  }

  function startEditRepo(catId, subId, repo) {
    setTab("catalog");
    setSelectedCatId(catId);
    setRepoForm({
      editingSlug: repo.slug,
      originCatId: catId,
      originSubId: subId,
      catId,
      subId,
      name: repo.name || "",
      slug: repo.slug || "",
      note: repo.note || "",
      stars: repo.stars || "",
      use: repo.use || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function fetchFromGitHub() {
    const slug = cleanSlug(repoForm.slug);
    if (!slug.includes("/")) return flash("error", "Enter owner/repo first (e.g. godotengine/godot).");
    setFetchingGh(true);
    try {
      const res = await fetch(`https://api.github.com/repos/${slug}`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
      const data = await res.json();
      setRepoForm((f) => ({
        ...f,
        slug: data.full_name || slug,
        name: f.name || data.name || slug.split("/")[1],
        note: data.description || f.note,
        stars: formatStars(data.stargazers_count),
        use: f.use || `Open-source ${data.language || "software"} project (${formatStars(data.stargazers_count)} stars).`,
      }));
      flash("ok", `Fetched live details for ${data.full_name}.`);
    } catch (e) {
      flash("error", e.message || "Could not fetch from GitHub.");
    } finally {
      setFetchingGh(false);
    }
  }

  function submitRepo(e) {
    e.preventDefault();
    const slug = cleanSlug(repoForm.slug);
    const name = repoForm.name.trim();
    if (!name || !slug.includes("/")) {
      return flash("error", "Provide both a repo name and valid owner/repo slug.");
    }
    if (!repoForm.catId || !repoForm.subId) {
      return flash("error", "Select a category and subcategory.");
    }
    const isDuplicate =
      curatedSlugs.has(slug.toLowerCase()) &&
      slug.toLowerCase() !== (repoForm.editingSlug || "").toLowerCase();
    if (isDuplicate) return flash("error", `Repo "${slug}" is already on the shelf.`);

    const entry = {
      name,
      slug,
      note: repoForm.note.trim() || "Useful open-source repository.",
      stars: repoForm.stars.trim() || "—",
      use: repoForm.use.trim() || `Useful open-source tool from ${slug}.`,
    };

    mutateCategories((draft) => {
      if (repoForm.editingSlug) {
        const oldCat = draft.find((c) => c.id === repoForm.originCatId);
        const oldSub = oldCat?.subcategories.find((s) => s.id === repoForm.originSubId);
        if (oldSub) {
          oldSub.repos = oldSub.repos.filter(
            (r) => r.slug.toLowerCase() !== repoForm.editingSlug.toLowerCase()
          );
        }
      }
      const targetCat = draft.find((c) => c.id === repoForm.catId);
      const targetSub = targetCat?.subcategories.find((s) => s.id === repoForm.subId);
      if (targetSub) targetSub.repos.unshift(entry);
      return draft;
    });

    setSelectedCatId(repoForm.catId);
    flash("ok", repoForm.editingSlug ? `Updated "${name}".` : `Added "${name}". Remember to Save Changes.`);
    resetRepoForm(repoForm.catId, repoForm.subId);
  }

  function deleteRepo(catId, subId, slug) {
    if (!window.confirm(`Remove "${slug}" from the catalog?`)) return;
    mutateCategories((draft) => {
      const cat = draft.find((c) => c.id === catId);
      const sub = cat?.subcategories.find((s) => s.id === subId);
      if (sub) sub.repos = sub.repos.filter((r) => r.slug !== slug);
      return draft;
    });
    flash("ok", `Removed "${slug}".`);
  }

  function promoteDiscovered(item) {
    const targetCatId =
      categories.find((c) => c.id === item.category)?.id || selectedCat?.id || categories[0]?.id || "";
    const targetCat = categories.find((c) => c.id === targetCatId);
    const targetSubId =
      targetCat?.subcategories.find((s) => s.id === item.subcategory)?.id ||
      targetCat?.subcategories[0]?.id ||
      "";
    setTab("catalog");
    setSelectedCatId(targetCatId);
    setRepoForm({
      editingSlug: null,
      originCatId: "",
      originSubId: "",
      catId: targetCatId,
      subId: targetSubId,
      name: item.name || item.slug.split("/")[1],
      slug: item.slug,
      note: item.note || "",
      stars: item.stars || "—",
      use: item.use || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    flash("ok", `Loaded "${item.name}" into the form — review and click Add repo.`);
  }

  const q = search.trim().toLowerCase();

  if (loading && locked) {
    return (
      <div className="nub-lock-wrap">
        <p className="nub-empty">Checking access…</p>
      </div>
    );
  }

  if (locked) {
    return (
      <div className="nub-lock-wrap">
        <form className="nub-lock-card" onSubmit={handleUnlock}>
          <span className="nub-badge">Nubiter</span>
          <h1>Protected admin</h1>
          <p className="nub-muted">Enter the password to open the Repo Shelf editor.</p>
          <input
            type="password"
            className="nub-input"
            placeholder="Password"
            autoFocus
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
          />
          {unlockError ? <p className="nub-lock-error">{unlockError}</p> : null}
          <div className="nub-lock-actions">
            <Link href="/" className="nub-btn">← Site</Link>
            <button type="submit" className="nub-btn is-primary">Unlock</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="nub-page">
      <header className="nub-top">
        <div className="nub-brand">
          <span className="nub-badge">Nubiter</span>
          <h1>Repo Shelf Admin</h1>
          <span className="nub-meta">
            {categories.length} categories · {totalRepos} curated repos
          </span>
        </div>

        <div className="nub-top-actions">
          {requiresKey ? (
            <button type="button" className="nub-btn" onClick={handleLock}>
              Lock
            </button>
          ) : null}
          <button type="button" className="nub-btn" onClick={exportFile}>
            Export repos.js
          </button>
          <button
            type="button"
            className="nub-btn is-primary"
            disabled={saving || loading}
            onClick={saveToDisk}
          >
            {saving ? "Saving…" : dirty ? "Save changes ●" : "Save changes"}
          </button>
          <Link href="/" className="nub-btn">
            ← Site
          </Link>
        </div>
      </header>

      {status.text ? (
        <div className={`nub-toast${status.kind === "error" ? " is-error" : " is-ok"}`} role="status">
          <span>{status.text}</span>
          <button type="button" onClick={() => setStatus({ kind: "", text: "" })} aria-label="Dismiss">
            ×
          </button>
        </div>
      ) : null}

      {!writableLocally && !requiresKey ? (
        <div className="nub-warn">
          Production mode: direct disk writes are disabled. Edit freely here, then click{" "}
          <strong>Export repos.js</strong> (or set <code>NUBITER_SECRET</code> on your server).
        </div>
      ) : null}

      <div className="nub-tabs">
        <button
          type="button"
          className={`nub-tab${tab === "catalog" ? " is-active" : ""}`}
          onClick={() => setTab("catalog")}
        >
          Catalog editor ({totalRepos})
        </button>
        <button
          type="button"
          className={`nub-tab${tab === "queue" ? " is-active" : ""}`}
          onClick={() => setTab("queue")}
        >
          Discovered queue ({discovered.filter((d) => !curatedSlugs.has(d.slug.toLowerCase())).length})
        </button>
      </div>

      {loading ? (
        <p className="nub-empty">Loading catalog…</p>
      ) : tab === "queue" ? (
        <section className="nub-card">
          <h2>Auto-discovered candidates</h2>
          <p className="nub-muted">
            Click <strong>Load into editor</strong> to customize and promote any discovered repo into your permanent curated catalog.
          </p>
          <div className="nub-queue">
            {discovered
              .filter((d) => !curatedSlugs.has(d.slug.toLowerCase()))
              .map((item) => (
                <div className="nub-queue-row" key={item.slug}>
                  <div>
                    <div className="nub-queue-title">
                      <strong>{item.name}</strong> <code>{item.slug}</code>{" "}
                      <span className="nub-pill">★ {item.stars}</span>
                      <span className="nub-pill">score {item.score}</span>
                      {item.category ? (
                        <span className="nub-pill">{item.category}/{item.subcategory}</span>
                      ) : item.proposedCategory ? (
                        <span className="nub-pill is-warn">new: {item.proposedCategory}</span>
                      ) : null}
                    </div>
                    <p className="nub-muted">{item.note}</p>
                  </div>
                  <button type="button" className="nub-btn is-accent" onClick={() => promoteDiscovered(item)}>
                    Load into editor
                  </button>
                </div>
              ))}
          </div>
        </section>
      ) : (
        <div className="nub-layout">
          {/* LEFT: CATEGORIES */}
          <aside className="nub-sidebar">
            <div className="nub-card">
              <h2>Categories</h2>
              <ul className="nub-cat-list">
                {categories.map((cat, idx) => {
                  const count = cat.subcategories.reduce((m, s) => m + s.repos.length, 0);
                  const on = selectedCat?.id === cat.id;
                  return (
                    <li key={cat.id} className={`nub-cat-row${on ? " is-active" : ""}`}>
                      <button
                        type="button"
                        className="nub-cat-select"
                        onClick={() => {
                          setSelectedCatId(cat.id);
                          if (!repoForm.editingSlug) {
                            setRepoForm((f) => ({
                              ...f,
                              catId: cat.id,
                              subId: cat.subcategories[0]?.id || "",
                            }));
                          }
                        }}
                      >
                        <span className="nub-swatch" style={{ background: cat.pastel }} />
                        <span className="nub-cat-name">{cat.name}</span>
                        <span className="nub-cat-count">{count}</span>
                      </button>
                      <div className="nub-cat-order">
                        <button type="button" title="Move up" disabled={idx === 0} onClick={() => moveCategory(cat.id, -1)}>
                          ↑
                        </button>
                        <button
                          type="button"
                          title="Move down"
                          disabled={idx === categories.length - 1}
                          onClick={() => moveCategory(cat.id, 1)}
                        >
                          ↓
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <form className="nub-mini-form" onSubmit={addCategory}>
                <h3>+ New category</h3>
                <input
                  className="nub-input"
                  placeholder="Category name (e.g. Robotics)"
                  value={newCat.name}
                  onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value, id: slugify(e.target.value) }))}
                />
                <input
                  className="nub-input"
                  placeholder="id (auto)"
                  value={newCat.id}
                  onChange={(e) => setNewCat((c) => ({ ...c, id: slugify(e.target.value) }))}
                />
                <input
                  className="nub-input"
                  placeholder="Short blurb"
                  value={newCat.blurb}
                  onChange={(e) => setNewCat((c) => ({ ...c, blurb: e.target.value }))}
                />
                <div className="nub-swatches">
                  {PALETTE_PRESETS.map((p, i) => (
                    <button
                      type="button"
                      key={p.label}
                      title={p.label}
                      className={`nub-swatch-btn${newCat.preset === i ? " is-active" : ""}`}
                      style={{ background: p.pastel }}
                      onClick={() => setNewCat((c) => ({ ...c, preset: i }))}
                    />
                  ))}
                </div>
                <button type="submit" className="nub-btn is-accent">
                  Add category
                </button>
              </form>
            </div>
          </aside>

          {/* RIGHT: ADD/EDIT REPO + SELECTED CATEGORY EDITOR */}
          <main className="nub-main">
            <form className="nub-card" onSubmit={submitRepo}>
              <div className="nub-card-head">
                <h2>{repoForm.editingSlug ? `Edit repo: ${repoForm.editingSlug}` : "+ Add repository"}</h2>
                {repoForm.editingSlug ? (
                  <button type="button" className="nub-btn" onClick={() => resetRepoForm()}>
                    Cancel edit
                  </button>
                ) : null}
              </div>

              <div className="nub-grid">
                <label>
                  <span>GitHub slug (owner/repo)</span>
                  <div className="nub-inline">
                    <input
                      className="nub-input"
                      placeholder="owner/repo or full GitHub URL"
                      value={repoForm.slug}
                      onChange={(e) => setRepoForm((f) => ({ ...f, slug: e.target.value }))}
                    />
                    <button type="button" className="nub-btn" disabled={fetchingGh} onClick={fetchFromGitHub}>
                      {fetchingGh ? "…" : "Auto-fill"}
                    </button>
                  </div>
                </label>

                <label>
                  <span>Display name</span>
                  <input
                    className="nub-input"
                    placeholder="Repo name"
                    value={repoForm.name}
                    onChange={(e) => setRepoForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </label>

                <label>
                  <span>Category</span>
                  <select
                    className="nub-input"
                    value={repoForm.catId}
                    onChange={(e) => {
                      const nextCat = categories.find((c) => c.id === e.target.value);
                      setRepoForm((f) => ({
                        ...f,
                        catId: e.target.value,
                        subId: nextCat?.subcategories[0]?.id || "",
                      }));
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Subcategory</span>
                  <select
                    className="nub-input"
                    value={repoForm.subId}
                    onChange={(e) => setRepoForm((f) => ({ ...f, subId: e.target.value }))}
                  >
                    {(formCat?.subcategories || []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Stars (display)</span>
                  <input
                    className="nub-input"
                    placeholder="e.g. 12.4k"
                    value={repoForm.stars}
                    onChange={(e) => setRepoForm((f) => ({ ...f, stars: e.target.value }))}
                  />
                </label>

                <label className="nub-span-2">
                  <span>One-line note</span>
                  <input
                    className="nub-input"
                    placeholder="What it does in plain English"
                    value={repoForm.note}
                    onChange={(e) => setRepoForm((f) => ({ ...f, note: e.target.value }))}
                  />
                </label>

                <label className="nub-span-2">
                  <span>Use it for (shown in detail modal)</span>
                  <textarea
                    className="nub-input nub-textarea"
                    rows={2}
                    placeholder="When a developer should reach for this repo"
                    value={repoForm.use}
                    onChange={(e) => setRepoForm((f) => ({ ...f, use: e.target.value }))}
                  />
                </label>
              </div>

              <div className="nub-form-actions">
                <button type="submit" className="nub-btn is-primary">
                  {repoForm.editingSlug ? "Update repo" : "Add repo"}
                </button>
              </div>
            </form>

            {selectedCat ? (
              <section className="nub-card">
                <div className="nub-card-head">
                  <h2>Edit category: {selectedCat.name}</h2>
                  <button
                    type="button"
                    className="nub-btn is-danger"
                    onClick={() => deleteCategory(selectedCat.id)}
                  >
                    Delete category
                  </button>
                </div>

                <div className="nub-grid">
                  <label>
                    <span>Name</span>
                    <input
                      className="nub-input"
                      value={selectedCat.name}
                      onChange={(e) => updateSelectedCat({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Color preset</span>
                    <div className="nub-swatches">
                      {PALETTE_PRESETS.map((p) => (
                        <button
                          type="button"
                          key={p.label}
                          title={p.label}
                          className={`nub-swatch-btn${selectedCat.pastel === p.pastel ? " is-active" : ""}`}
                          style={{ background: p.pastel }}
                          onClick={() =>
                            updateSelectedCat({
                              deep: p.deep,
                              stroke: p.stroke,
                              pastel: p.pastel,
                              ink: p.ink,
                            })
                          }
                        />
                      ))}
                    </div>
                  </label>
                  <label className="nub-span-2">
                    <span>Blurb</span>
                    <input
                      className="nub-input"
                      value={selectedCat.blurb}
                      onChange={(e) => updateSelectedCat({ blurb: e.target.value })}
                    />
                  </label>
                </div>

                <div className="nub-sub-bar">
                  <form className="nub-inline" onSubmit={addSubcategory}>
                    <input
                      className="nub-input"
                      placeholder="+ New subcategory name"
                      value={newSubName}
                      onChange={(e) => setNewSubName(e.target.value)}
                    />
                    <button type="submit" className="nub-btn is-accent">
                      Add subcategory
                    </button>
                  </form>
                  <input
                    className="nub-input nub-search"
                    type="search"
                    placeholder="Filter repos in category…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                {selectedCat.subcategories.map((sub) => {
                  const visibleRepos = sub.repos.filter(
                    (r) => !q || `${r.name} ${r.slug} ${r.note}`.toLowerCase().includes(q)
                  );
                  return (
                    <div className="nub-sub-block" key={sub.id}>
                      <div className="nub-sub-head">
                        <input
                          className="nub-sub-title-input"
                          value={sub.name}
                          onChange={(e) => renameSubcategory(sub.id, e.target.value)}
                        />
                        <span className="nub-pill">{sub.repos.length} repos</span>
                        <button
                          type="button"
                          className="nub-btn is-danger is-sm"
                          onClick={() => deleteSubcategory(sub.id)}
                        >
                          Delete
                        </button>
                      </div>

                      {visibleRepos.length === 0 ? (
                        <p className="nub-muted">No repos here yet.</p>
                      ) : (
                        <div className="nub-repo-list">
                          {visibleRepos.map((repo) => (
                            <div className="nub-repo-row" key={repo.slug}>
                              <div className="nub-repo-info">
                                <div>
                                  <strong>{repo.name}</strong> <code>{repo.slug}</code>{" "}
                                  <span className="nub-pill">★ {repo.stars}</span>
                                </div>
                                <p className="nub-muted">{repo.note}</p>
                              </div>
                              <div className="nub-repo-actions">
                                <button
                                  type="button"
                                  className="nub-btn is-sm"
                                  onClick={() => startEditRepo(selectedCat.id, sub.id, repo)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="nub-btn is-danger is-sm"
                                  onClick={() => deleteRepo(selectedCat.id, sub.id, repo.slug)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            ) : null}
          </main>
        </div>
      )}
    </div>
  );
}
