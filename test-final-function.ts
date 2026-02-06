import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function getAutomationFieldDef() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log("Getting Test Case work item type definition...");
    const workItemType = await witApi.getWorkItemType(project, 'Test Case');
    
    // Look for automation status field
    for (const field of workItemType.fields || []) {
      if (field.referenceName?.includes('AutomationStatus') || field.name?.includes('Automation')) {
        console.log(`\nFound field: ${field.name} (${field.referenceName})`);
        console.log(`Type: ${field.type}`);
        console.log(`Required: ${field.alwaysRequired}`);
        if (field.allowedValues && field.allowedValues.length > 0) {
          console.log(`Allowed values: ${field.allowedValues.join(', ')}`);
        }
      }
    }
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

getAutomationFieldDef();
