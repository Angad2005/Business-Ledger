# Evidence Model

Evidence = a pointer to organizational proof, not a content copy.

```ts
{
  commitmentId, source: "jira"|"confluence"|"jsm"|"manual",
  sourceId, sourceUrl, excerpt?, sourceUpdatedAt?, capturedAt,
  evidenceType: "promise"|"decision"|"delivery"|"blocker",
  verificationStatus: "unverified"|"verified"|"stale"|"rejected"
}
```

## Policies

- Excerpts truncated to 500 chars (`MAX_EXCERPT_LENGTH`).
- `verificationStatus` starts `unverified`; humans (or verify flow) mark
  `verified`/`stale`/`rejected`.
- `delivery`-type verified evidence is required before fulfillment.
- Source content access is enforced by Atlassian permissions on `asUser`
  calls — PromiseLedger never bypasses them.
