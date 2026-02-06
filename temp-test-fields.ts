import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function createMinimalTestCase() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    // Get story fields
    const story = await witApi.getWorkItem(178371);
    
    console.log("Creating minimal test case with only essential fields...");
    
    // Create with minimal required fields
    const operations = [
      { op: 'add', path: '/fields/System.Title', value: 'Test Case - Verify Error Handling and Edge Cases' },
      { op: 'add', path: '/fields/System.Description', value: 'Verify that the application properly handles error conditions and edge cases during secure flag validation for session cookies.' },
      { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] },
      { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields?.['Safe-Trintech.Component'] },
      { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] },
      { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] },
      { op: 'add', path: '/fields/Automation_Status', value: 'Planned' }
    ];

    console.log("Attempting to create test case...");
    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    console.log(` SUCCESS! Created test case ${result.id}`);
    
    // Now add it to the test suite 186125
    console.log("Adding test case to suite 186125...");
    const testApi = await connection.getTestApi();
    
    // Add test case to suite
    const suiteTestCase = {
      testCase: {
        id: result.id!
      }
    };
    
    await testApi.addTestCasesToSuite(project, 178798, 186125, [suiteTestCase.testCase.id!.toString()]);
    console.log(` SUCCESS! Added test case ${result.id} to suite 186125`);
    
    // Link to story
    const linkOperations = [
      {
        op: 'add',
        path: '/relations/-',
        value: {
          rel: 'System.LinkTypes.Hierarchy-Reverse',
          url: `https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workItems/178371`
        }
      }
    ];
    
    await witApi.updateWorkItem(undefined, linkOperations, result.id!, project);
    console.log(` SUCCESS! Linked test case ${result.id} to story 178371`);
    
  } catch (error: any) {
    console.error(' Error:', error.message);
  }
}

createMinimalTestCase();
