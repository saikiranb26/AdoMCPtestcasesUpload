# Quick Start: Generate Test Cases from User Story

## 🚀 **NEW** 2-Minute Automated Setup

### Option A: **FULLY AUTOMATED** (Recommended)
```powershell
# Get your work item ID from Azure DevOps (e.g., 154746)
npm run auto:testcases 154746

# The script will:
# ✅ Fetch story details automatically from Azure DevOps
# ✅ Analyze story content intelligently (UI changes, workflows, business rules)
# ✅ Generate 8-15+ dynamic test cases specific to each story
# ✅ Create contextual test cases based on story type (UI removal, data flow, etc.)
# ✅ Save to markdown, JSON, and Excel files using Azure DevOps template format
# ✅ Include dynamic story title and assigned user information
# ✅ Format Excel with proper step-by-step structure for ADO import
# ✅ Include comprehensive categories: UI Validation, Security, Performance, etc.
# ✅ Ready for immediate use with no manual editing needed!
```

**That's it! No copy-pasting, no manual work needed! 🎉**

### Option B: Manual Copilot Integration (Legacy)

#### 1. Get Your User Story ID
Find the work item ID from your Azure DevOps sprint board (e.g., `12345`)

#### 2. Fetch Story Details
```powershell
npm run fetch:story 12345
```

#### 3. Copy Output to Copilot
Copy the formatted output from the terminal

#### 4. Open Copilot Chat
In VS Code, open Copilot Chat and paste:
```
I have a user story that needs test cases. Please use the generate-testcases-from-story prompt template to create comprehensive test cases.

[Paste the user story details here]

Generate test cases that cover:
- All acceptance criteria (positive scenarios)
- Negative/error scenarios  
- Edge cases and boundary conditions
- UI, functional, and integration aspects
```

#### 5. Review & Refine
Copilot will generate detailed test cases. Review and ask for modifications if needed:
- "Add more security test cases"
- "Include performance testing scenarios"
- "Add accessibility test cases"

## 📝 Example Output

You'll get test cases like:

```markdown
### TC_12345_001: User Login with Valid Credentials
- **Type**: Functional
- **Priority**: High
- **Preconditions**: 
  - User has valid account
  - System is accessible
- **Test Steps**:
  1. Navigate to login page
  2. Enter valid username
  3. Enter valid password
  4. Click login button
- **Expected Results**: User successfully logged in and redirected to dashboard
- **Maps to AC**: AC1

### TC_12345_002: User Login with Invalid Password
- **Type**: Functional  
- **Priority**: High
- **Test Steps**:
  1. Navigate to login page
  2. Enter valid username
  3. Enter invalid password
  4. Click login button
- **Expected Results**: Error message displayed, login fails
- **Maps to AC**: AC2
```

## 🎯 Pro Tips

1. **Be Specific**: The more detailed your acceptance criteria, the better test cases you'll get
2. **Iterate**: Ask Copilot to refine specific test cases or add missing scenarios
3. **Save Templates**: Keep successful prompts for reuse across similar stories
4. **Link Context**: Mention if this story relates to existing features for better context

## 🔄 Quick Commands Reference

```powershell
# 🚀 NEW: Fully automated test case generation (RECOMMENDED)
npm run auto:testcases <work-item-id>

# 📊 NEW: Test Excel generation (uses template from docs folder)
npm run test:excel

# Traditional: Health check
npm run health:ado

# Traditional: Fetch story details only
npm run fetch:story <work-item-id>

# Traditional: Upload test cases (if you create JSON format)
npm run generate:testcases upload test-suite.json <story-id>
```

## 🎯 **NEW** What You Get Automatically

When you run `npm run auto:testcases 154746`, you automatically get:

✅ **8-15+ dynamic test case types based on story content:**
- **UI Validation**: Element removal/addition, layout integrity
- **Process Flow**: Workflow navigation and integration testing
- **Business Logic**: Rules validation and edge case handling  
- **Data Management**: Data integrity and processing validation
- **Security**: Access control and permission testing
- **Error Handling**: Negative scenarios and graceful error recovery
- **Performance**: Response times and system resource testing
- **Compatibility**: Cross-browser and cross-platform testing
- **Regression Testing**: Ensuring no existing functionality breaks

✅ **Professional formatting with:**
- Unique test case IDs (TC_154746_001, etc.)
- Priority levels and test types
- Step-by-step instructions
- Expected results
- Acceptance criteria mapping

✅ **Ready-to-use files:**
- 📄 Markdown format for documentation
- 📊 JSON format for potential ADO upload
- 📈 Excel format using your template from docs folder

That's it! You now have a **zero-manual-work** system to automatically generate comprehensive test cases from your user stories in under 2 minutes! 🎉