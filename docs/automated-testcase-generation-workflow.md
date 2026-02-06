# Automated Test Case Generation Workflow

This document describes the complete workflow for automatically generating test cases from Azure DevOps user story acceptance criteria using GitHub Copilot.

## 🎯 Overview

The workflow enables you to:
1. Fetch a user story from Azure DevOps with its acceptance criteria
2. Use GitHub Copilot to automatically generate comprehensive test cases
3. Upload generated test cases back to Azure DevOps
4. Link test cases to the original user story

## 📋 Prerequisites

### Environment Setup
- ✅ Node.js 18+ installed
- ✅ Azure DevOps Personal Access Token (PAT) with permissions:
  - Work Items (Read/Write)
  - Test Management (Read/Write)
- ✅ Environment variables configured (see `.env.example`)

### Required Permissions
Your Azure DevOps PAT needs the following scopes:
- `vso.work_write` - Create and update work items
- `vso.test_write` - Create and manage test cases
- `vso.project` - Access project information

## 🚀 Step-by-Step Workflow

### Step 1: Setup Environment
```powershell
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your actual values

# Load environment and start VS Code
.\Load-ADO-Env.ps1
```

### Step 2: Fetch User Story Details
```powershell
# Fetch user story from Azure DevOps
npm run fetch:story <work-item-id>

# Example:
npm run fetch:story 12345
```

This will output formatted user story details that you can copy directly into Copilot Chat.

### Step 3: Generate Test Cases with Copilot

1. **Open GitHub Copilot Chat** in VS Code
2. **Load the prompt template**: 
   ```
   @workspace /generate-testcases-from-story.prompt.md
   ```
3. **Paste the user story details** from Step 2
4. **Ask Copilot to generate test cases**:
   ```
   Generate comprehensive test cases for this user story following the prompt template.
   ```

### Step 4: Review and Refine Test Cases

Copilot will generate test cases following this structure:

```markdown
# Test Cases for User Story: [ID] - [Title]

## Story Information
- Story ID, Title, Sprint, Priority

## Acceptance Criteria Summary
- List of all acceptance criteria

## Generated Test Cases
- TC_[StoryID]_001: Positive scenario
- TC_[StoryID]_002: Negative scenario  
- TC_[StoryID]_003: Edge case
- etc.

## Test Coverage Matrix
- Maps each AC to relevant test cases
```

### Step 5: Export Test Cases (Optional)

If you want to upload test cases to Azure DevOps:

1. **Save the generated test cases** as a JSON file (follow the TestSuite interface)
2. **Upload to Azure DevOps**:
   ```powershell
   npm run generate:testcases upload test-suite-12345.json 12345
   ```

## 📁 File Structure

```
GitHubCoPilotBestPractices/
├── .github/prompts/
│   └── generate-testcases-from-story.prompt.md    # Main prompt template
├── scripts/
│   ├── fetch-user-story.ts                       # Fetch story from ADO
│   ├── generate-testcases.ts                     # Upload test cases to ADO
│   └── ado-healthcheck.ts                        # Verify ADO connection
├── .env.example                                  # Environment template
└── Load-ADO-Env.ps1                             # Environment loader
```

## 🎨 Customization Options

### Customize Test Case Types
Edit the prompt template to include your specific test types:
- Performance testing requirements
- Security testing scenarios
- Accessibility compliance checks
- Mobile-specific test cases

### Modify Test Case Format
Update the `TestCase` interface in `generate-testcases.ts` to match your team's standards:
- Add custom fields
- Change priority levels
- Include additional metadata

### Team-Specific Prompts
Create variations of the main prompt for different contexts:
- API testing scenarios
- UI component testing
- Integration testing
- Regression testing suites

## 📊 Test Coverage Guidelines

The automated generation follows these coverage principles:

| Coverage Type | Percentage | Examples |
|--------------|------------|-----------|
| **Positive Testing** | 70% | Happy path, valid inputs, successful flows |
| **Negative Testing** | 20% | Invalid inputs, error conditions, exceptions |
| **Edge Cases** | 10% | Boundary values, limits, corner cases |

### Quality Checklist
- [ ] Each acceptance criterion has corresponding test cases
- [ ] Both positive and negative scenarios are covered
- [ ] Test steps are clear and actionable
- [ ] Expected results are specific and measurable
- [ ] Test data requirements are identified
- [ ] Cross-functional aspects (security, performance) are considered

## 🔧 Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Work item not found" | Invalid story ID or permissions | Verify ID and PAT permissions |
| "Connection failed" | Network or authentication issue | Check PAT and network connectivity |
| "Test case creation failed" | Missing required fields | Review test case format and required fields |
| "Link creation failed" | Insufficient permissions | Ensure PAT has test management scope |

### Debug Commands
```powershell
# Test ADO connection
npm run health:ado

# Verify environment variables
echo $env:AZDO_ORG
echo $env:AZDO_PROJECT
# PAT should not be echoed for security

# Check specific work item access
npm run fetch:story <work-item-id>
```

## 🚀 Advanced Usage

### Batch Processing
```powershell
# Process multiple stories
$stories = @(12345, 12346, 12347)
foreach ($story in $stories) {
    npm run fetch:story $story
    # Manual Copilot generation step
    # npm run generate:testcases upload "test-suite-$story.json" $story
}
```

### Integration with CI/CD
```yaml
# Example Azure DevOps pipeline step
- task: PowerShell@2
  displayName: 'Generate Test Cases'
  inputs:
    script: |
      npm run fetch:story $(System.WorkItemId)
      # Additional automation steps
```

## 📈 Metrics and Reporting

Track the effectiveness of your automated test case generation:

- **Coverage Metrics**: % of acceptance criteria covered
- **Test Case Quality**: Review comments and updates needed
- **Time Savings**: Compare manual vs. automated generation time
- **Defect Detection**: Track issues found by generated test cases

## 🤝 Best Practices

1. **Review Generated Test Cases**: Always review and refine Copilot's output
2. **Maintain Prompt Templates**: Keep prompts updated with team standards
3. **Regular PAT Rotation**: Update authentication tokens regularly
4. **Version Control**: Track changes to prompt templates and scripts
5. **Team Training**: Ensure team members understand the workflow

## 📚 Additional Resources

- [Azure DevOps REST API Documentation](https://docs.microsoft.com/en-us/rest/api/azure/devops/)
- [GitHub Copilot Best Practices](https://docs.github.com/en/copilot)
- [Test Case Design Patterns](./test-design-patterns.md)

---

**Next Steps**: Try the workflow with a sample user story to familiarize yourself with the process, then adapt the prompts and scripts to match your team's specific requirements.