import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function testCreateMinimalCase() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    // Get story fields
    const story = await witApi.getWorkItem(178371);
    console.log("Required fields from story:", {
      productRelease: story.fields?.['Safe-Trintech.ProductRelease'],
      component: story.fields?.['Safe-Trintech.Component'],
      areaPath: story.fields?.['System.AreaPath'],
      iterationPath: story.fields?.['System.IterationPath']
    });

    // Try different automation field names
    const testFields = [
      'Microsoft.VSTS.TCM.AutomationStatus',
      'Microsoft.VSTS.TCM.Automation_Status',
      'Safe-Trintech.AutomationStatus',
      'System.AutomationStatus'
    ];

    for (const fieldName of testFields) {
      try {
        console.log(`\nTesting field: ${fieldName}`);
        
        const operations = [
          { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
          { op: 'add', path: '/fields/System.Title', value: `Test Case - Field Test ${Date.now()}` },
          { op: 'add', path: `/fields/${fieldName}`, value: 'Not Automated' },
          { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] },
          { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields?.['Safe-Trintech.Component'] },
          { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] },
          { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] }
        ];

        const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
        console.log(`SUCCESS with ${fieldName}! Created work item ${result.id}`);
        
        // Delete it immediately
        await witApi.deleteWorkItem(result.id!, project);
        console.log(`Cleaned up work item ${result.id}`);
        break;
        
      } catch (error: any) {
        console.log(`FAILED with ${fieldName}: ${error.message}`);
      }
    }
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

testCreateMinimalCase();
