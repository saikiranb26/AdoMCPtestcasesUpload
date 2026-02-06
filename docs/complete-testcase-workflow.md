# Complete Test Case Management Workflow

## 🚀 End-to-End Process: Story → Test Cases → Azure DevOps Upload

### Phase 1: Generate Test Cases
```powershell
# Generate test cases for your story
npm run auto:testcases <story-id> -- --auto

# Example:
npm run auto:testcases 154746 -- --auto
```

### Phase 2: Manual Review & Excel Preparation
1. **Review Generated Excel**: Open the generated `.xlsx` file from `generated-testcases` folder
2. **Manual Adjustments**: Make any necessary edits to test cases in Excel
3. **Save Changes**: Save the Excel file in the same folder with same name

### Phase 3: Prepare for Azure DevOps Upload
```powershell
# Prepare upload instructions and copy data
npm run prepare:upload <story-id>
```

### Phase 4: Azure DevOps Upload Process

#### Step 1: Navigate to Test Plans
1. Open Azure DevOps → Go to **Test Plans**
2. Select your **Test Plan ID** (from config file)

#### Step 2: Create/Find Test Suite
**Option A: Create New Requirement-Based Suite**
1. Click **"+ New Suite"** → **"Requirement-based suite"**
2. Search for your story ID (e.g., `154746`)
3. Select the story and create suite
4. Suite name will be: `"154746 - Match Dashboard - Aged Transactions"`

**Option B: Use Existing Suite**
1. Find existing suite by Story ID or Sprint Number
2. Open the suite

#### Step 3: Upload Test Cases Using Grid Method
1. In your test suite, click **"See Options"** dropdown
2. Select **"Add test cases using grid"**
3. Grid view opens with empty test case rows

#### Step 4: Copy & Paste Test Cases
1. **From Excel**: Select rows 2 to end (all test case data)
   - Include: Title, Step Action, Step Result columns
   - Copy the selected range
2. **To Azure DevOps Grid**: 
   - Click in the **first column of first empty row**
   - Paste (`Ctrl+V`)
   - All test cases will populate automatically
3. Click **"Save"** to upload all test cases

### Phase 5: Verification
1. Wait 2-3 minutes for Azure DevOps to process
2. Refresh the test suite
3. Verify all test cases are uploaded correctly
4. Check test case details and assignments

## 🛠️ Helper Commands

```powershell
# Complete workflow for a story
npm run full:workflow <story-id> <test-plan-id> <suite-id>

# Just prepare upload data
npm run prepare:upload <story-id>

# Generate upload instructions
npm run upload:guide <story-id>

# Update configuration
npm run config:update
```

## 📋 Configuration Management

### Update Test Plan/Suite Settings
Edit `config/testcase-upload-config.json`:
```json
{
  "storyConfigs": {
    "154746": {
      "testPlanId": 12345,
      "suiteId": 67890,
      "suiteName": "154746 - Match Dashboard - Aged Transactions",
      "sprintNumber": "Sprint 23"
    }
  }
}
```

## 🔄 Complete Example Workflow

### Story 154746 Example:
```bash
# 1. Generate test cases
npm run auto:testcases 154746 -- --auto

# 2. Manual review (optional)
# Open: generated-testcases/TestCases_154746_[timestamp].xlsx
# Make edits, save file

# 3. Prepare for upload  
npm run prepare:upload 154746

# 4. Follow upload guide
# Output will show:
# - Excel file location
# - Test Plan ID: 12345
# - Suite instructions
# - Copy/paste guide

# 5. Manual steps in Azure DevOps
# - Open Test Plan 12345
# - Create/find suite "154746 - Match Dashboard - Aged Transactions"  
# - Use grid method to paste test cases
# - Save and verify
```

## 📊 What You Get

### Automated Generation:
✅ **Story-specific test cases** with proper formatting  
✅ **Excel files** ready for Azure DevOps import  
✅ **Configuration management** for test plans and suites  
✅ **Upload instructions** customized per story  

### Manual Process Support:
✅ **Step-by-step guidance** for Azure DevOps upload  
✅ **Copy/paste optimization** for grid method  
✅ **Verification checklist** to ensure success  
✅ **Configuration templates** for new stories  

## 🎯 Benefits

1. **Zero Code Upload**: Uses Azure DevOps UI grid method (no API needed)
2. **Story Context**: Test cases linked to specific user stories  
3. **Suite Management**: Automatic requirement-based suite creation
4. **Bulk Upload**: All test cases uploaded in single operation
5. **Traceability**: Complete audit trail from story to test cases

## 🚨 Important Notes

- **Manual Step Required**: Azure DevOps upload must be done through UI (no import API available)
- **Excel Format**: Generated Excel matches Azure DevOps grid structure exactly
- **Suite Creation**: Requirement-based suites link test cases to user stories automatically
- **Timing**: Allow 2-3 minutes for Azure DevOps to process uploaded test cases

This workflow ensures **complete traceability** from user story → test case generation → Azure DevOps test management! 🎉