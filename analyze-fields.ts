import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function analyzeTestCaseFields() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log(" ANALYZING Test Case work item type...");
    
    // Get work item type definition
    const workItemType = await witApi.getWorkItemType(project, 'Test Case');
    
    console.log(" REQUIRED FIELDS:");
    console.log("=" * 50);
    
    for (const field of workItemType.fields || []) {
      if (field.alwaysRequired) {
        console.log(` REQUIRED: ${field.referenceName} (${field.name})`);
        if (field.allowedValues && field.allowedValues.length > 0) {
          console.log(`    Allowed values: ${field.allowedValues.join(', ')}`);
        }
        if (field.defaultValue) {
          console.log(`    Default: ${field.defaultValue}`);
        }
      }
    }
    
    console.log("\n  CONDITIONAL REQUIRED FIELDS:");
    console.log("=" * 50);
    
    for (const field of workItemType.fields || []) {
      if (!field.alwaysRequired && (field.name?.toLowerCase().includes('time') || 
                                    field.name?.toLowerCase().includes('estimated') ||
                                    field.referenceName?.toLowerCase().includes('time') ||
                                    field.referenceName?.toLowerCase().includes('estimated'))) {
        console.log(`  ${field.referenceName} (${field.name})`);
        console.log(`    Required: ${field.alwaysRequired}`);
        if (field.allowedValues && field.allowedValues.length > 0) {
          console.log(`    Allowed values: ${field.allowedValues.join(', ')}`);
        }
        if (field.defaultValue) {
          console.log(`    Default: ${field.defaultValue}`);
        }
      }
    }
    
  } catch (error: any) {
    console.error(' Error:', error.message);
  }
}

analyzeTestCaseFields();
