import type { ConfluenceGateway, ConfluencePageSnapshot } from "../../../ports/confluence.gateway";
import type { CommitmentDraft } from "../../../domain/commitments/commitment.types";
import { callAtlassian, route } from "../atlassian-api";
import type { AuthContext } from "../atlassian-api";

interface ConfluencePageResponse {
  id: string;
  title: string;
  spaceId: string;
  status: string;
  _links?: { webui?: string; base?: string };
  version?: { number: number; createdAt?: string };
  body?: { storage?: { value?: string } };
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function mapPage(raw: ConfluencePageResponse): ConfluencePageSnapshot {
  return {
    pageId: raw.id,
    title: raw.title,
    spaceKey: raw.spaceId,
    url: raw._links?.webui ? `${raw._links.base ?? ""}${raw._links.webui}` : "",
    excerpt: raw.body?.storage?.value ? stripHtml(raw.body.storage.value).slice(0, 500) : undefined,
    updatedAt: raw.version?.createdAt,
  };
}

export function createConfluenceGateway(auth: AuthContext = "asApp"): ConfluenceGateway {
  return {
    async getPage(pageId) {
      const res = await callAtlassian<ConfluencePageResponse>(
        auth,
        "confluence",
        route`/wiki/api/v2/pages/${pageId}?body-format=storage`
      );
      if (res.status === 404) return null;
      if (res.status >= 400) throw new Error(`Confluence getPage ${pageId} failed: ${res.status}`);
      return mapPage(res.body);
    },

    async searchPages(cql, limit = 25) {
      const res = await callAtlassian<{ results: ConfluencePageResponse[] }>(
        auth,
        "confluence",
        route`/wiki/rest/api/content/search?cql=${encodeURIComponent(cql)}&limit=${limit}&expand=body.storage,version`
      );
      if (res.status >= 400) throw new Error(`Confluence search failed: ${res.status}`);
      return (res.body.results ?? []).map(mapPage);
    },

    async extractCandidates(pageId) {
      const page = await this.getPage(pageId);
      if (!page?.excerpt) return [];
      const drafts: CommitmentDraft[] = [];
      const sentences = page.excerpt.split(/(?<=[.!?])\s+/);
      const promisePattern = /(?:we will|will deliver|promise[sd]? to|commit(?:ted)? to)\s+(.+?)(?:\s+by\s+([A-Z][a-z]+ \d{1,2}(?:,? \d{4})?))?(?:[.!?]|$)/i;
      for (const sentence of sentences) {
        const m = sentence.match(promisePattern);
        if (m) {
          drafts.push({
            title: m[1].trim(),
            description: sentence.trim(),
            dueAt: m[2] ? new Date(m[2]).toISOString() : undefined,
            sourceRef: `confluence:${page.pageId}`,
            sourceUrl: page.url,
          });
        }
      }
      return drafts;
    },
  };
}
