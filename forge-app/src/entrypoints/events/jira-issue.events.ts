import { container } from "../../container";
import { extractCandidate } from "../../application/commitments/extract-candidate";
import type { CommitmentDeps } from "../../application/commitments/create-commitment";

interface ForgeIssueEvent {
  issue: { key: string; fields?: { summary?: string } };
}

function commitmentDeps() {
  const c = container("asApp");
  const deps: CommitmentDeps & { jira: typeof c.jira; confluence: typeof c.confluence } = {
    commitments: c.commitments,
    evidence: c.evidence,
    riskSnapshots: c.riskSnapshots,
    relatedWork: c.relatedWork,
    audit: c.audit,
    jira: c.jira,
    confluence: c.confluence,
  };
  return deps;
}

/** On Jira issue create/update: extract promise candidates (never auto-activate). */
export async function jiraIssueHandler(event: ForgeIssueEvent) {
  const key = event?.issue?.key;
  if (!key) return;
  try {
    await extractCandidate(commitmentDeps(), { kind: "jira", id: key }, "system:forge-trigger");
  } catch (err) {
    // Extraction is best-effort; never fail the trigger on parse misses.
    console.warn(`PromiseLedger extraction failed for ${key}:`, err);
  }
}

export const jiraIssueUpdated = jiraIssueHandler;
export const jiraIssueCreated = jiraIssueHandler;
