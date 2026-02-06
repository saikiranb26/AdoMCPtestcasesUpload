# Prompt: Generate Test Cases From Acceptance Criteria

## Purpose
Produce structured test cases (JSON + Markdown summary) from a story's acceptance criteria, either sourced from a local story markdown file or pulled dynamically from Azure DevOps using a Work Item ID.

## Inputs Required
1. Story source: (a) local file path `docs/stories/Type-ID.md` OR (b) Work Item ID (e.g. 185525)
2. Context tags (optional): domain, component, risk level.
3. Indicate if negative / boundary / performance scenarios are required.

## Checklist Instructions (Follow Sequentially)
1. Acquire acceptance criteria:
   - If Work Item ID provided and no local file: instruct user to run `npm run pull:ac --id <ID>` then read the generated markdown.
   - Else read the provided story file.
2. Normalize each acceptance criterion to a one-line form `AC#: <statement>`.
3. For each AC generate test case variants:
   - Positive / expected path.
   - Negative / failure condition (if meaningful).
   - Boundary / edge (numeric ranges, date expiries, string limits).
4. Assign priority:
   - High: core user path, security, financial impact.
   - Medium: typical variations.
   - Low: cosmetic or unlikely edge.
5. Decide automationCandidate:
   - True if deterministic, stable & does not rely on external email inbox or manual approval.
6. Build structured JSON schema:
```
{
  "storyId": "Type-ID",
  "sourceWorkItemId": 185525,
  "testCases": [
    {
      "tempId": "TC-001",
      "title": "...",
      "priority": "High",
      "automationCandidate": true,
      "acRef": "AC1",
      "preConditions": ["User logged in"],
      "tags": ["component-x","positive"],
      "notes": "Rationale or risk",
      "steps": [
        {"num":1,"action":"...","expected":"..."},
        {"num":2,"action":"...","expected":"..."}
      ]
    }
  ]
}
```
7. Validate: each test case must have ≥1 step, title ≤120 chars, expected results not empty.
8. Output JSON first (fenced block) then a Markdown table summary.
9. Finish with the marker line: `READY FOR REVIEW`.

## Markdown Table Format
| Temp ID | AC Ref | Title | Priority | Autom | Step Count |
|---------|--------|-------|----------|-------|------------|

## Rules & Conventions
- Do NOT invent acceptance criteria not present in source.
- If AC ambiguous, append `?` and add a note in the test case `notes` field.
- If no AC found: generate placeholder `AC1: <TO BE DEFINED>` and flag all test cases with `notes: "REVIEW_AC"`.
- Avoid coupling steps to UI selectors; describe actions functionally.

## Output Example (Truncated)
```
{
  "storyId": "UserStory-185525",
  "sourceWorkItemId": 185525,
  "testCases": [
    {
      "tempId": "TC-001",
      "title": "Successful reset sends email",
      "priority": "High",
      "automationCandidate": true,
      "acRef": "AC1",
      "preConditions": ["Registered user exists"],
      "tags": ["reset","positive"],
      "notes": "Core path",
      "steps": [
        {"num":1,"action":"Navigate to Reset Password page","expected":"Page loads"},
        {"num":2,"action":"Submit registered email","expected":"Success confirmation and email queued"}
      ]
    }
  ]
}
```

READY FOR REVIEW
