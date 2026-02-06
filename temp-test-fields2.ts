import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function createOneTestCase() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    // Get story fields
    const story = await witApi.getWorkItem(178371);
    
    console.log("Creating one test case with all working fields...");
    
    const operations = [
      { op: 'add', path: '/fields/System.Title', value: 'Verify Error Handling and Edge Cases' },
      { op: 'add', path: '/fields/System.Description', value: 'Verify that the application properly handles error conditions and edge cases during secure flag validation for session cookies.' },
      { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigate to the application login page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Login page loads successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>' },
      { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: 2 },
      { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] },
      { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields?.['Safe-Trintech.Component'] },
      { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] },
      { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] },
      { op: 'add', path: '/fields/Automation_Status', value: 'Planned' },
      { op: 'add', path: '/fields/Microsoft.VSTS.Scheduling.Effort', value: '0.5' }
    ];

    console.log("Creating test case...");
    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    console.log(` Test case created: ${result.id}`);
    console.log(` URL: https://dev.azure.com/trintech-coe/Cadency/_workitems/edit/${result.id}`);
    
    console.log("Now manually add this test case to Suite 186125 in Azure DevOps!");
    
  } catch (error: any) {
    console.error(' Error:', error.message);
  }
}

createOneTestCase();

