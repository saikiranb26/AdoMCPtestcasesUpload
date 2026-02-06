import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function getAllFields() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log("Getting ALL fields from working test case 168258...");
    
    const templateCase = await witApi.getWorkItem(168258);
    
    console.log("ALL FIELDS from test case 168258:");
    console.log("=".repeat(50));
    
    for (const [field, value] of Object.entries(templateCase.fields || {})) {
      console.log(`'${field}': ${JSON.stringify(value)},`);
    }
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

getAllFields();
