import { upstreams } from "./content";

const USER = "Sachin001k";
export type Pull = { title: string; url: string; state: "open" | "merged" | "closed" };
export type Fork = (typeof upstreams)[number] & { fork: string; pulls: Pull[] };

/** Shown when GitHub can't be reached. */
const KNOWN: Record<string, Pull[]> = {
  "electron/electron": [{ title: "docs: add Use Selection for Find guide and fiddle for macOS", url: "https://github.com/electron/electron/pull/55170", state: "open" }],
};

async function get(path: string) {
  const token = process.env.GITHUB_TOKEN;
  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.json();
}

type Hit = { title: string; html_url: string; state: string; repository_url: string; pull_request?: { merged_at: string | null } };

export async function getForks(): Promise<Fork[]> {
  const [search, ...repos] = await Promise.allSettled([
    get(`/search/issues?q=${encodeURIComponent(`type:pr author:${USER} -user:${USER}`)}&per_page=100`),
    ...upstreams.map((u) => get(`/repos/${u.repo}`)),
  ]);
  const hits: Hit[] | null = search.status === "fulfilled" ? search.value.items : null;
  return upstreams
    .map((u, i) => {
      const r = repos[i];
      const pulls = hits
        ? hits.filter((h) => h.repository_url.toLowerCase().endsWith(`/repos/${u.repo.toLowerCase()}`)).map((h): Pull => ({
            title: h.title, url: h.html_url, state: h.pull_request?.merged_at ? "merged" : h.state === "open" ? "open" : "closed",
          }))
        : (KNOWN[u.repo] ?? []);
      return { ...u, stars: r.status === "fulfilled" ? r.value.stargazers_count : u.stars, fork: `https://github.com/${USER}/${u.repo.split("/")[1]}`, pulls };
    })
    .sort((a, b) => b.pulls.length - a.pulls.length);
}
