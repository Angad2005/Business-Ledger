export interface ConfluencePageSnapshot {
  pageId: string;
  title: string;
  spaceKey: string;
  url: string;
  excerpt?: string;
  updatedAt?: string;
}

export interface ConfluenceGateway {
  getPage(pageId: string): Promise<ConfluencePageSnapshot | null>;
  searchPages(cql: string, limit?: number): Promise<ConfluencePageSnapshot[]>;
  extractCandidates(pageId: string): Promise<import("../domain/commitments/commitment.types").CommitmentDraft[]>;
}
