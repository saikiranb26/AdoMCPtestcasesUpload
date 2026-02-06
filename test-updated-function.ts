import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function testMoreAutomationValues() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    const story = await witApi.getWorkItem(178371);
    
    // More possible automation status values
    const automationValues = [
      'To Do',
      'NotAutomated',
      'InProgress', 
      'NA',
      'No',
      'Yes',
      'None',
      '',
      null
    ];

    for (const automationValue of automationValues) {
      try {
        console.log(`Testing automation value: "${automationValue}"`);
        
        const operations = [
          { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
          { op: 'add', path: '/fields/System.Title', value: `Test - ${Date.now()}` },
          { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] },
          { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields?.['Safe-Trintech.Component'] },
          { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] },
          { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] }
        ];

        if (automationValue !== null) {
          operations.push({ op: 'add', path: '/fields/Microsoft.VSTS.TCM.AutomationStatus', value: automationValue });
        }

        const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
        console.log(` SUCCESS with "${automationValue}"! Created ${result.id}`);
        
        await witApi.deleteWorkItem(result.id!, project);
        console.log(` Cleaned up ${result.id}`);
        break;
        
      } catch (error: any) {
        console.log(` Failed with "${automationValue}": ${error.message.substring(0, 100)}...`);
      }
    }
    
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

testMoreAutomationValues();
