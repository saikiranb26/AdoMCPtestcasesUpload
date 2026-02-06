# Test Case Automation System - Usage Guide

##  Overview
This automation system generates comprehensive test cases for Azure DevOps user stories and automatically uploads them to specified test suites.

##  Quick Start

### Method 1: Batch Script (Easiest)
```bash
# Generate and upload test cases for a story
run-automation.bat 178371

# Specify a different suite
run-automation.bat 178371 186125
```

### Method 2: Direct TypeScript Execution
```bash
# Default suite (186125)
npx ts-node automation/testcase-automation.ts 178371

# Custom suite
npx ts-node automation/testcase-automation.ts 178371 186125
```

### Method 3: PowerShell
```powershell
# Set environment and run
$env:STORY_ID = "178371"
$env:SUITE_ID = "186125"
npx ts-node automation/testcase-automation.ts $env:STORY_ID $env:SUITE_ID
```

##  What It Does

1. **Fetches User Story** - Retrieves story details from Azure DevOps
2. **Generates Test Cases** - Creates 4 comprehensive test cases:
   - Core Functionality Validation
   - Security Implementation Testing  
   - Edge Case and Browser Compatibility
   - Compliance and Regression Validation
3. **Saves Files** - Exports as JSON, Markdown, and Excel formats
4. **Creates in Azure DevOps** - Uses Work Item Tracking API
5. **Adds to Suite** - Links test cases to specified test suite

##  Configuration

### Default Settings (`automation/config.json`)
```json
{
  "azureDevOps": {
    "organizationUrl": "https://dev.azure.com/trintech-coe",
    "project": "Cadency", 
    "testPlanId": 178798,
    "defaultSuiteId": 186125
  },
  "fieldMappings": {
    "Estimated manual testing time": 5,
    "New Priority": "High",
    "Automation_Status": "Planned",
    "Master Regression Suite": true,
    "Test Category": "No selection made"
  }
}
```

### Updating Configuration
1. Edit `automation/testcase-automation.ts` - Update `CONFIG` object
2. Or modify `automation/config.json` and update the script to read from it

##  Customization

### Adding New Field Mappings
Update the `FIELD_MAPPINGS` object in `testcase-automation.ts`:
```typescript
const FIELD_MAPPINGS = {
    'Your Custom Field': 'Your Value',
    'Another Field': 123,
    // ... existing mappings
};
```

### Changing Test Case Generation Logic
Modify the `generateComprehensiveTestCases()` method to customize:
- Number of test cases generated
- Test case titles and descriptions
- Test steps and expected results
- Priority levels

### Different Project/Organization
Update these values in the `CONFIG` object:
```typescript
const CONFIG = {
    organizationUrl: 'https://dev.azure.com/your-org',
    project: 'YourProject',
    testPlanId: 12345,
    defaultSuiteId: 67890,
    // ...
};
```

##  File Structure
```
automation/
 testcase-automation.ts    # Main automation script
 config.json              # Configuration file
 README.md                # This file

generated-testcases/          # Output directory
 testcases_[ID]_[timestamp].json
 testcases_[ID]_[timestamp].md
 ...

run-automation.bat           # Windows batch script
```

##  Authentication
The system uses Personal Access Token (PAT) authentication. Update the token in:
- `CONFIG.personalAccessToken` in `testcase-automation.ts`
- Or store in environment variable and reference it

##  Success Indicators
When automation completes successfully, you'll see:
-  Connected to Azure DevOps
-  Found: [Story Title]
-  Generated X comprehensive test cases  
-  Created Test Case ID: XXXXX (for each test case)
-  Successfully added test case XXXXX to suite
-  AUTOMATION COMPLETE!

##  Output Links
The system provides direct links to:
- Test Suite: `https://dev.azure.com/trintech-coe/Cadency/_testPlans/execute?planId=178798&suiteId=186125`
- Generated files in `./generated-testcases/`

##  Troubleshooting

### Common Issues:
1. **Authentication Error**: Update PAT token
2. **Field Validation Error**: Verify exact field names in Azure DevOps
3. **Story Not Found**: Confirm story ID exists and is accessible
4. **Suite Addition Failed**: Check test plan and suite IDs

### Debug Mode:
Add more logging by modifying console output in the script.

##  Future Enhancements
- Environment-based configuration
- Multiple output formats (Excel, CSV)
- Bulk processing of multiple stories
- Custom test case templates
- Integration with CI/CD pipelines

---

##  Support
For issues or enhancements, update this documentation and share with your team.

##  Success Story
This system successfully automated test case creation for Story 178371, generating and uploading 4 comprehensive test cases (IDs: 186140-186143) to Suite 186125.
