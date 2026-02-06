import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function createFromTemplate() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log("Copying field structure from existing test case 168258...");
    
    // Get the existing test case
    const templateCase = await witApi.getWorkItem(168258);
    
    // Get story fields for required values
    const story = await witApi.getWorkItem(178371);
    
    // Create operations by copying relevant fields
    const operations = [
      { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
      { op: 'add', path: '/fields/System.Title', value: 'Test Case from API - Verify Error Handling and Edge Cases' },
      { op: 'add', path: '/fields/System.Description', value: 'Automated test case upload from API' },
      { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] },
      { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields?.['Safe-Trintech.Component'] },
      { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] },
      { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] }
    ];

    // Copy specific fields from template test case that might be required
    const fieldsToCopy = [
      'Automation_Status',
      'Microsoft.VSTS.TCM.AutomationStatus', 
      'Estimated_Manual_Testing_Time',
      'Microsoft.VSTS.TCM.EstimatedTime',
      'Master Regression Suite',
      'Test Category',
      'Performance Test'
    ];

    for (const fieldName of fieldsToCopy) {
      if (templateCase.fields?.[fieldName] !== undefined) {
        operations.push({
          op: 'add',
          path: `/fields/${fieldName}`,
          value: templateCase.fields[fieldName]
        });
        console.log(`Copied field: ${fieldName} = ${templateCase.fields[fieldName]}`);
      }
    }

    console.log(`Creating test case with ${operations.length} fields...`);
    
    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    console.log(` SUCCESS! Created test case ${result.id}`);
    
  } catch (error: any) {
    console.error(' Error:', error.message);
  }
}

createFromTemplate();
