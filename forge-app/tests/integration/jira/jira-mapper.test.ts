import { describe, it, expect } from "vitest";
import jiraFixture from "../../fixtures/demo-commitment.json";
import { toRelatedWork } from "../../../src/adapters/atlassian/jira/jira.mapper";
import type { JiraIssueSnapshot } from "../../../src/ports/jira.gateway";

describe("jira mapper", () => {
  it("maps issue snapshot to related work", () => {
    const issue = jiraFixture.jiraIssue as unknown as JiraIssueSnapshot;
    const work = toRelatedWork(issue, "cmp_demo_1");
    expect(work.product).toBe("jira");
    expect(work.sourceId).toBe("ONB-142");
    expect(work.isBlocked).toBe(true);
    expect(work.commitmentId).toBe("cmp_demo_1");
    expect(work.id).toBe("cmp_demo_1:ONB-142");
  });
});
