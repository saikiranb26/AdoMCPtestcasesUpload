# 🚀 Quick Reference: Complete Test Case Workflow

## 📋 One Command Complete Workflow
```powershell
# Generate test cases + prepare for Azure DevOps upload
npm run full:workflow <story-id>

# Example:
npm run full:workflow 154746
```

## 🛠️ Step-by-Step Commands

### 1. Generate Test Cases Only
```powershell
npm run auto:testcases 154746 -- --auto
```

### 2. Prepare Upload Instructions
```powershell
npm run prepare:upload 154746
```

### 3. Update Configuration
```powershell
# Set test plan and suite
npm run config:update 154746 --test-plan-id=123 --suite-id=456 --sprint="Sprint 24"
```

## 🎯 Advanced Workflow Examples

### Complete workflow with Azure DevOps configuration:
```powershell
npm run full:workflow 154746 --test-plan-id=12345 --suite-id=67890 --sprint="Sprint 24"
```

### Skip generation, just prepare upload:
```powershell
npm run full:workflow 154746 --no-generate --test-plan-id=12345
```

### Create new suite with custom name:
```powershell
npm run full:workflow 154746 --test-plan-id=12345 --suite-name="Dashboard Feature Tests"
```

## 📊 Configuration File

Edit `config/testcase-upload-config.json` to set defaults:
```json
{
  "defaultSettings": {
    "organization": "trintech-coe",
    "project": "Cadency",
    "defaultTestPlanId": 12345
  },
  "storyConfigs": {
    "154746": {
      "testPlanId": 12345,
      "suiteId": 67890,
      "suiteName": "154746 - Match Dashboard - Aged Transactions"
    }
  }
}
```

## 🔄 Manual Azure DevOps Steps (After Script Completion)

### 1. Open Azure DevOps
- Navigate to Test Plans
- Open Test Plan ID (from script output)

### 2. Create/Find Test Suite  
- Create requirement-based suite for your story
- Or open existing suite ID (from script output)

### 3. Upload Test Cases via Grid
- Click "See Options" → "Add test cases using grid"
- Copy test cases from Excel (row 2 onwards)
- Paste in first column of grid
- Click Save

### 4. Verify Upload
- Wait 2-3 minutes for processing  
- Refresh suite to see uploaded test cases
- Verify all test cases are present

## 📁 File Locations

### Generated Files:
- **Excel**: `generated-testcases/TestCases_<story-id>_<timestamp>.xlsx`
- **Markdown**: `generated-testcases/testcases_<story-id>_<timestamp>.md` 
- **JSON**: `generated-testcases/testcases_<story-id>_<timestamp>.json`

### Configuration:
- **Config**: `config/testcase-upload-config.json`
- **Workflow Guide**: `docs/complete-testcase-workflow.md`

## 🎯 Complete Example

```powershell
# 1. Run complete workflow
npm run full:workflow 154746 --test-plan-id=12345

# Output shows:
# ✅ Test cases generated: TestCases_154746_1763631234567.xlsx
# ✅ Upload instructions for Test Plan 12345
# ✅ Suite name: "154746 - Match Dashboard - Aged Transactions"

# 2. Manual steps in Azure DevOps:
# - Open Test Plan 12345
# - Create suite "154746 - Match Dashboard - Aged Transactions" 
# - Use grid to upload test cases from Excel
# - Verify 6 test cases uploaded successfully

# Result: Complete traceability from story → test cases → Azure DevOps
```

## 🚨 Troubleshooting

### Script Issues:
```powershell
# Check Azure DevOps connection
npm run health:ado

# Verify story exists
npm run fetch:story 154746

# Check generated files
ls generated-testcases/
```

### Upload Issues:
- Ensure Excel file is not open when copying
- Copy from row 2 (skip header row)
- Include all columns (Title, Step Action, Step Result)  
- Paste in first column of Azure DevOps grid
- Allow 2-3 minutes for processing

## 🎉 Benefits

✅ **Zero-Code Solution**: No API development needed  
✅ **Complete Automation**: Story → Excel in one command  
✅ **Azure DevOps Ready**: Perfect format for grid upload  
✅ **Traceability**: Test cases linked to user stories  
✅ **Configuration Management**: Reusable settings per story  
✅ **Manual Control**: Review and edit before upload  

**🎯 Result: Complete test case management from user story to Azure DevOps in under 5 minutes!**