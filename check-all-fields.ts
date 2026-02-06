import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function copyFromExisting() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log("Finding an existing test case to copy field names from...");
    
    // Get the test case from the screenshot (168258)
    const existingTestCase = await witApi.getWorkItem(168258);
    
    console.log("Fields from existing test case 168258:");
    for (const [field, value] of Object.entries(existingTestCase.fields || {})) {
      if (field.toLowerCase().includes('estimated') || 
          field.toLowerCase().includes('time') ||
          field.toLowerCase().includes('manual') ||
          field.toLowerCase().includes('regression') ||
          field.toLowerCase().includes('category') ||
          field.toLowerCase().includes('performance')) {
        console.log(`${field}: ${value}`);
      }
    }
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

copyFromExisting();
