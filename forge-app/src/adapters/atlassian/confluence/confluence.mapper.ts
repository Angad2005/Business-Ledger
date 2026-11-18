import type { ConfluencePageSnapshot } from "../../../ports/confluence.gateway";

export function toEvidenceSourceRef(page: ConfluencePageSnapshot): { sourceId: string; sourceUrl: string } {
  return { sourceId: page.pageId, sourceUrl: page.url };
}
