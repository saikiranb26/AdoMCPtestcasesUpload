# How to Get Real Story Details for Accurate Test Cases

## Problem
The current workflow is generating sample/fake data instead of fetching the real details from Azure DevOps Story 182659 due to MCP authentication issues.

## Solution Options

### Option 1: Provide Real Story Details Manually (Recommended)

1. **Get Real Story Details**:
   - Open Azure DevOps: https://dev.azure.com/trintech-coe
   - Navigate to work item 182659
   - Copy the title, description, and acceptance criteria

2. **Use the Manual Input Script**:
   ```powershell
   .\set-real-story-data.ps1 -Title "REAL_STORY_TITLE" -Description "REAL_STORY_DESCRIPTION" -AcceptanceCriteria "Criteria1|Criteria2|Criteria3"
   ```

3. **Run the Workflow**:
   ```powershell
   .\quick-start-testcase-workflow-clean.ps1 -StoryId 182659 -TestPlanId 178798 -SuiteId 186925
   ```

### Option 2: Fix MCP Authentication

1. **Verify Token Permissions**:
   - Check if the ADO_MCP_AUTH_TOKEN has proper read permissions for work items
   - Ensure the token hasn't expired

2. **Test MCP Connection**:
   - Try accessing Azure DevOps REST API directly with the token
   - Verify organization URL is correct

### Option 3: Direct API Call

If MCP continues to fail, we can implement a direct Azure DevOps REST API call within the workflow.

## Example Usage for Real Data

```powershell
# Example with real story details (replace with actual data from Story 182659)
.\set-real-story-data.ps1 `
  -Title "Implement Advanced Search Functionality" `
  -Description "As a user, I want to search with advanced filters so that I can find specific content quickly" `
  -AcceptanceCriteria "Given a user on search page, when they apply filters, then results are filtered accordingly|Given search with no results, when user searches, then helpful message is displayed|Given user has search results, when they clear filters, then all results are shown"

# Then run the workflow
.\quick-start-testcase-workflow-clean.ps1 -StoryId 182659 -TestPlanId 178798 -SuiteId 186925
```

## Current Issue Status

❌ **MCP Authentication**: Failing with 401 Unauthorized  
❌ **Real Story Data**: Not being fetched  
✅ **Sample Data Generation**: Working (but inaccurate)  
✅ **Test Case Generation**: Working (but based on fake data)  
✅ **Excel Generation**: Working  
✅ **MCP Upload Scripts**: Generated and ready  

## Next Steps

1. Get the real details from Story 182659 in Azure DevOps
2. Use the manual input script to provide real data
3. Run the workflow to generate accurate test cases
4. Review and execute the MCP upload script