# Test Case Generation & Azure DevOps Upload Workflow

This document explains the end-to-end flow for generating test cases from a user story's acceptance criteria, producing an Excel file (based on the repository template `Template VSTS (1).xlsx`), reviewing/modifying it, and uploading the test cases into Azure DevOps Test Plans using the "Add test cases using grid" option.

---
## 1. Overview
**Goal:** Streamline QA workflow so that after a story moves to Test, test cases are auto-generated from acceptance criteria, reviewed, and imported into a specific Test Suite folder in Azure DevOps.

**Key Assets:**
- Story markdown file (planned location): `docs/stories/STORY-XXXX.md`
- Prompt template (planned): `.github/prompts/generate-testcases.prompt.md`
- Excel template: `docs/Template VSTS (1).xlsx`
- Generation script (planned): `scripts/generate-testcases.ts`
- Upload script (planned): `scripts/upload-testcases.ts`

---
## 2. Source Story & Acceptance Criteria Convention
Create a story file per work item:
```
# STORY-1234: <Short Title>

## Acceptance Criteria
AC1: ...
AC2: ...
AC3: ...

## Business Rules
- Rule 1

## Notes
Edge cases, assumptions, data setups.
```
Optional: Include Gherkin scenarios for richer step derivation.

---
## 3. Copilot Chat Prompt Usage Flow
1. Open Copilot Chat.
2. Invoke prompt: `Use generate-testcases prompt for docs/stories/STORY-1234.md`.
3. Copilot parses ACs and produces:
   - Structured JSON (machine ingestible)
   - Markdown preview of test cases
4. Review JSON/Markdown; ask for refinements (missing negative/boundary cases, etc.).
5. Once accepted, save JSON to `artifacts/testcases/STORY-1234.json`.
6. Run generation script to produce Excel in `artifacts/testcases/STORY-1234.xlsx`.

---
## 4. Excel Structure & Mapping
Leverage existing template `Template VSTS (1).xlsx`. Recommended workbook layout:

### Sheet: TestCases
| Column | Description | Azure DevOps Field Mapping |
|--------|-------------|----------------------------|
| Story ID | Source story identifier | Custom tag / Related link |
| Temp Case ID | Local sequential ID (TC-001) | Not stored (internal) |
| Title | Concise test case title | System.Title |
| Priority | High / Medium / Low | Microsoft.VSTS.Common.Priority (1/2/3) |
| Tags | Comma-separated | System.Tags |
| Automation Candidate | Yes/No | Microsoft.VSTS.TCM.AutomationStatus |
| AC Ref | AC1 / AC2 etc. | Tag or description prefix |
| Pre-Conditions | Setup requirements | Description field (prepend) |
| Notes | Rationale / risk notes | Description field (append) |

### Sheet: Steps
| Column | Description | Azure DevOps Mapping |
|--------|-------------|----------------------|
| Temp Case ID | Joins to TestCases | Internal linking |
| Step # | Order | Converted to XML sequence |
| Action | What is done | Step action node |
| Expected Result | Outcome assertion | Step expected node |
| Data (optional) | Test data variant | Included in action text |

### Optional Sheet: GridUpload
Flatten steps for rapid copy/paste into Azure DevOps grid UI:
| Title | Priority | Automation | AC Ref | Step1 Action | Step1 Expected | Step2 Action | Step2 Expected | ... |
Guideline: Limit to first 10 steps for grid convenience; long cases uploaded via API instead.

---
## 5. Manual Review & Modification
You may adjust titles, priorities, expected results directly in Excel:
- Keep Temp Case IDs stable until upload.
- If adding a new case, assign next sequential Temp Case ID (e.g., TC-017).
- Ensure each case appears in both `TestCases` and `Steps` sheets.

Validation Checklist before upload:
- No blank Titles.
- Each Temp Case ID has ≥1 step.
- Priority ∈ {High, Medium, Low}.
- Expected Result not blank.
- Automation Candidate ∈ {Yes, No}.

---
## 6. Upload to Azure DevOps – Grid Method (Manual)
Use this when you prefer the UI over automation.
1. Open Azure DevOps: Test Plans > Select Plan > Navigate to target Suite folder.
2. Click `New` > `Add test cases using grid`.
3. From Excel `GridUpload` sheet:
   - Select rows (excluding header).
   - Copy (Ctrl+C).
   - Paste into the grid Title column; Azure DevOps will expand rows.
4. For multi-step cases:
   - Open each created test case.
   - Add steps manually (Action / Expected) referencing Excel `Steps` sheet.
5. Save all changes.

Pros: Fast initial population. Cons: Manual step entry for multi-step cases.

---
## 7. Upload via Script (Automated – Planned)
Script `scripts/upload-testcases.ts` will:
1. Parse Excel into objects.
2. For each test case, build Azure DevOps Work Item (Test Case) via WIT API.
3. Transform steps into Azure DevOps TCM XML for `Microsoft.VSTS.TCM.Steps` field.
4. Link to story (if story Work Item exists) via relation.
5. Add test case to target suite using Test Plan API.
6. Output summary JSON mapping Temp IDs → Azure DevOps IDs.

Required Environment Variables (`.env`):
- AZDO_ORG
- AZDO_PROJECT
- AZDO_PLAN_ID
- AZDO_SUITE_ID
- AZDO_PAT (Personal Access Token)

Retry Strategy:
- 3 attempts on 429/5xx with exponential backoff (1s, 3s, 7s).

---
## 8. Recommended JSON Schema (for generation step)
```json
{
  "storyId": "STORY-1234",
  "testCases": [
    {
      "tempId": "TC-001",
      "title": "Reset email sends link for registered user",
      "priority": "High",
      "automationCandidate": true,
      "acRef": "AC1",
      "preConditions": ["User has a registered account"],
      "tags": ["reset","positive"],
      "notes": "Core path",
      "steps": [
        {"num":1,"action":"Navigate to Reset Password page","expected":"Page loads"},
        {"num":2,"action":"Enter registered email and submit","expected":"Success confirmation message"}
      ]
    }
  ]
}
```

---
## 9. Copilot Prompt Skeleton (Planned)
```
You are assisting a QA engineer. Given the story file: docs/stories/STORY-1234.md
1. Extract numbered acceptance criteria.
2. For each AC, produce at least: positive, negative, boundary (if applicable).
3. Output JSON matching the schema (see repository docs/workflow-testcases.md).
4. Infer priority (High if core path or security-related; else Medium; edge cases Low).
5. Mark automationCandidate true if deterministic, stable, and not requiring email inbox access.
6. Provide a Markdown summary table after JSON.
7. Include READY FOR REVIEW at the end.
```

---
## 10. Edge Cases & QA Review Flags
Flag cases needing attention with a Notes value:
- Missing expected outcome clarity → `REVIEW_EXPECTED`
- Ambiguous business rule interpretation → `REVIEW_RULE`
- Complex multi-system flows → `REVIEW_COMPLEX`

---
## 11. Security & Secrets
- Store PAT only in local `.env` (gitignored).
- Rotate PAT regularly and scope minimally (Work Item + Test Plan).
- Never commit Excel containing credentials or sensitive test data.

---
## 12. Future Enhancements
- Auto-build `GridUpload` sheet from multi-step sheet.
- Gherkin scenario parsing for step derivation.
- Risk scoring to set priority automatically.
- Duplicate detection across suites (Title + AC Ref similarity).
- Automated update (sync) if Excel changes after initial upload.

---
## 13. Troubleshooting
| Issue | Cause | Resolution |
|-------|-------|------------|
| Missing steps after upload | XML generation failure | Validate steps array & regenerate XML |
| Duplicate test cases | Title reused | Add unique suffix or consolidate steps |
| PAT rejected | Expired or insufficient scopes | Recreate PAT with required scopes |
| Grid paste misaligned | Hidden columns or merged cells | Use clean `GridUpload` sheet without merged cells |

---
## 14. Quick Manual Flow Summary
1. Generate JSON via Copilot Chat.
2. Convert to Excel (script or manual template fill).
3. Review & adjust.
4. Use Grid upload for initial cases OR run upload script for full automation.
5. Verify cases & steps in Azure DevOps.
6. Link back to story & mark test readiness.

---
## 15. Status Markers (for Automation)
Include a footer line in generated JSON file:
`"statusMarker": "READY_FOR_UPLOAD"`
Script checks this before proceeding; prevents premature uploads.

---
## 16. Minimal Command Examples (Planned Scripts)
```powershell
# Generate Excel from JSON
node .\scripts\generate-testcases.js --story STORY-1234

# Validate Excel before upload
node .\scripts\validate-testcases.js --file .\artifacts\testcases\STORY-1234.xlsx

# Upload to Azure DevOps
node .\scripts\upload-testcases.js --file .\artifacts\testcases\STORY-1234.xlsx
```
(Actual filenames may use .ts and require a build step.)

---
## 17. Approval Gate (Optional CI)
- PR adds JSON + Excel.
- Reviewer applies label `qa-approved`.
- GitHub Action triggers upload script.

---
## 18. Summary
This workflow formalizes a repeatable, semi-automated path from acceptance criteria → structured test cases → Excel artifact → Azure DevOps import. Manual grid upload remains available; scripted upload improves scale and consistency.

---
*Version: initial draft*
