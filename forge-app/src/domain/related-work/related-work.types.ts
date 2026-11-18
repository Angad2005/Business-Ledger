export type RelatedWorkProduct = "jira" | "confluence" | "jsm";

export interface RelatedWork {
  id: string;
  commitmentId: string;
  product: RelatedWorkProduct;
  sourceId: string; // e.g. Jira issue key "ONB-142"
  title: string;
  status: string;
  assigneeAccountId?: string;
  dueAt?: string;
  url: string;
  isBlocked: boolean;
  updatedAtSource?: string;
}
