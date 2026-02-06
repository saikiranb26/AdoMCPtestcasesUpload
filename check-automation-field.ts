import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function checkAutomationField() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    // Query for test cases
    const wiql = {
      query: "SELECT [System.Id] FROM WorkItems WHERE [System.WorkItemType] = 'Test Case' AND [System.TeamProject] = 'Cadency'"
    };
    
    const queryResult = await witApi.queryByWiql(wiql);
    if (queryResult.workItems && queryResult.workItems.length > 0) {
      const testCaseId = queryResult.workItems[0].id!;
      console.log(`Checking test case ${testCaseId} for automation fields...`);
      
      const testCase = await witApi.getWorkItem(testCaseId);
      console.log("Automation-related fields:");
      
      for (const [field, value] of Object.entries(testCase.fields || {})) {
        if (field.toLowerCase().includes('automation') || field.toLowerCase().includes('status')) {
          console.log(`${field}: ${value}`);
        }
      }
    }
  } catch (error: any) {
    console.error("Error:", error.message);
  }
}

checkAutomationField();
