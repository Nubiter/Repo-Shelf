// Public endpoint returning the latest auto-discovered repos stored in Netlify Blobs.
// Mounted at /api/discovered so the Next.js frontend hydrates fresh updates live
// without needing a full rebuild.

import { getStore } from "@netlify/blobs";

const STORE_NAME = "repo-shelf";
const BLOB_KEY = "discovered";

export const config = {
  path: "/api/discovered",
};

export default async function handler() {
  try {
    const store = getStore(STORE_NAME);
    const data = await store.get(BLOB_KEY, { type: "json" });
    const payload = data && Array.isArray(data.repos) ? data : { repos: [], updatedAt: null };
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return new Response(JSON.stringify({ repos: [], updatedAt: null }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
}
