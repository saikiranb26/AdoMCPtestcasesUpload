import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function testMinimalCase() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    // Get story fields first
    const story = await witApi.getWorkItem(178371);
    
    console.log("Testing minimal test case creation...");
    
    const operations = [
      { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
      { op: 'add', path: '/fields/System.Title', value: `Test Case - ${Date.now()}` },
      { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] },
      { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields?.['Safe-Trintech.Component'] },
      { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] },
      { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] }
    ];

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    console.log(` SUCCESS! Created test case ${result.id} without automation field`);
    
    // Clean up
    await witApi.deleteWorkItem(result.id!, project);
    console.log(` Cleaned up test case ${result.id}`);
    
  } catch (error: any) {
    console.error(' Minimal test failed:', error.message);
  }
}

testMinimalCase();
