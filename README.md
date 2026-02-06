
# GitHub Copilot Best Practices (VS Code)

## 🎯 Purpose
This repository provides a **reference implementation of best practices** for using **GitHub Copilot in Visual Studio Code**.  
It demonstrates how to configure **instructions**, maintain **documentation**, and create **reusable prompt files** that help teams use Copilot effectively across the development lifecycle.  

The intent is for every team to:
- Download or fork this repository  
- Integrate the patterns into their own product codebase  
- Extend or customize the prompts and docs to reflect their **team’s specific best practices**  


---

## ⚙️ What’s Included
- **Copilot Instructions**  
  Centralized guidance (`copilot-instructions.md`) to ground Copilot in your project context, coding style, and workflow.  

- **Reusable Prompt Files** (`.github/prompts/`)  
  - `/story-breakdown` → Analyze story + acceptance criteria → create actionable tasks  
  - `/implement-task` → Implement tasks using **TDD** and best practices  
  - `/validate-task` → Verify implementation meets **acceptance criteria, tests, and docs**  

- **Documentation Templates** (`docs/`)  
  - **Best Practices** → coding/testing guidelines  
  - **Testing Strategy** → framework conventions, coverage expectations  
  - **Definition of Done** → when work is considered complete  
  - **Glossary** → shared domain language  
  - **ADRs** → record architecture/design decisions  

---

## 🚀 How to Use
1. **Clone this repository** locally or fork it into your org.  
2. Place the `.github/prompts/` and `copilot-instructions.md` into your product codebase.  
3. Adapt the `docs/` folder to reflect your **product-specific practices**.  
4. In VS Code:  
   - Open Copilot Chat and run `/story-breakdown`, `/implement-task`, or `/validate-task`  
   - Fill in the required inputs (story, acceptance criteria, task details)  
   - Review and refine outputs based on your context  
5. Evolve and extend the prompts + docs as your project grows.  

---

## ✅ Benefits
- **Consistency** → Everyone uses the same standards when working with Copilot  
- **Productivity** → Reusable prompts speed up planning, coding, and validation  
- **Quality** → Enforces TDD, documentation updates, and Definition of Done  
- **Adaptability** → Teams can quickly add their own prompts and best practices  

---

## 📖 Next Steps
- Add your **product’s domain-specific docs** (API guides, workflows, architecture)  
- Create **team-specific prompts** (e.g., generate API stubs, enforce security patterns)  
- Continuously refine documentation and prompts as part of your **Definition of Done**  

---

## 🤝 Contributing
- Submit improvements to this best-practices repo via pull requests  
- Share new prompt patterns or doc structures so others can adopt them  
- Keep discussions open: treat this as a **living guide** that evolves with Copilot  

---

## 🔌 Azure DevOps MCP Server Integration
This workspace includes an MCP server configuration for Azure DevOps in `.vscode/mcp.json`. It enables Copilot Chat to perform Azure DevOps operations (e.g., creating test cases) once environment variables and a Personal Access Token (PAT) are provided.

### Environment Variables
Define these in a local `.env` (never commit secrets). See `.env.example`:
```
AZDO_ORG=yourOrgName
AZDO_PROJECT=YourProject
AZDO_PAT=pat_token_here
AZDO_PLAN_ID=1234
AZDO_SUITE_ID=5678
```

### Health Check
Install dependencies then run:
```powershell
npm install
npm run health:ado
```
Successful output: `OK: Connected to org '...' project '...'`.

### Common Startup Issues
| Symptom | Cause | Fix |
|---------|-------|-----|
| `command not found` | Node not installed | Install Node.js >= 18 |
| 401 Unauthorized | PAT invalid or expired | Recreate PAT with required scopes (Work Items, Test Plan) |
| Project not found | Wrong name / case | Verify project name in Azure DevOps UI |
| Network errors | Proxy / firewall | Set `HTTPS_PROXY` / `HTTP_PROXY` env vars |

Further workflow details for test case generation and upload: `docs/workflow-testcases.md`.

# AdoMCPtestcasesUpload
Generation of testcases from workitem, reviewing and uploading the testcases to specific suite id by using ADO MCP

