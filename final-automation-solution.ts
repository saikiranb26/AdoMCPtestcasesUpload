import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function solveAutomationIssue() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log(" FINAL AUTOMATION SOLUTION");
    console.log("============================");
    
    // Get story fields for copying
    const story = await witApi.getWorkItem(178371);
    
    console.log(" Got story fields successfully");
    
    // Try the simplest possible test case creation with field discovery
    const testFields = {
      'System.WorkItemType': 'Test Case',
      'System.Title': 'API Test - Verify Error Handling and Edge Cases',
      'System.Description': 'Test case created via API automation for story 178371',
      'Microsoft.VSTS.TCM.Steps': '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigate to application&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify secure flag behavior&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>',
      'Microsoft.VSTS.Common.Priority': 2,
      'Safe-Trintech.ProductRelease': story.fields?.['Safe-Trintech.ProductRelease'],
      'Safe-Trintech.Component': story.fields?.['Safe-Trintech.Component'], 
      'System.AreaPath': story.fields?.['System.AreaPath'],
      'System.IterationPath': story.fields?.['System.IterationPath'],
      'Automation_Status': 'Planned'
    };

    // Try common time field variations
    const timeFieldOptions = [
      'Microsoft.VSTS.Scheduling.OriginalEstimate',
      'Microsoft.VSTS.Scheduling.RemainingWork', 
      'Microsoft.VSTS.Scheduling.CompletedWork',
      'Microsoft.VSTS.TCM.Parameters',
      'Safe-Trintech.EstimatedManualTestingTime',
      'Estimated_Manual_Testing_Time',
      'EstimatedManualTestingTime'
    ];

    for (const timeField of timeFieldOptions) {
      try {
        console.log(`\n Testing with time field: ${timeField}`);
        
        const testFieldsWithTime = {
          ...testFields,
          [timeField]: '0.5'  // 30 minutes
        };

        const operations = Object.entries(testFieldsWithTime).map(([field, value]) => ({
          op: 'add',
          path: `/fields/${field}`,
          value: value
        }));

        const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
        
        console.log(` SUCCESS! Created test case ${result.id} with field: ${timeField}`);
        console.log(` URL: https://dev.azure.com/trintech-coe/Cadency/_workitems/edit/${result.id}`);
        
        // Now create all 4 test cases using this working pattern
        console.log("\n Creating all 4 test cases...");
        await createAllTestCases(witApi, project, story, timeField);
        
        return; // Success - exit the function
        
      } catch (error: any) {
        console.log(` Failed with ${timeField}: ${error.message.substring(0, 100)}...`);
      }
    }
    
    console.log("\n All time field options failed. Trying without time field...");
    
    // Final attempt without time field
    const operations = Object.entries(testFields).map(([field, value]) => ({
      op: 'add', 
      path: `/fields/${field}`,
      value: value
    }));

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    console.log(` SUCCESS without time field! Created test case ${result.id}`);
    
  } catch (error: any) {
    console.error(' Final error:', error.message);
  }
}

async function createAllTestCases(witApi: any, project: string, story: any, workingTimeField: string) {
  const testCases = [
    {
      title: 'Verify Error Handling and Edge Cases',
      description: 'Verify that the application properly handles error conditions and edge cases during secure flag validation for session cookies.'
    },
    {
      title: 'Verify Performance and Response Times', 
      description: 'Verify that secure flag implementation does not negatively impact application performance or response times.'
    },
    {
      title: 'Verify Cross-Browser Compatibility',
      description: 'Verify that secure flag behavior is consistent across different browsers and browser versions.'
    },
    {
      title: 'Verify No Regression in Existing Functionality',
      description: 'Verify that implementing secure flags does not break or negatively impact existing application functionality.'
    }
  ];

  const createdIds = [];
  
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    
    const fields = {
      'System.WorkItemType': 'Test Case',
      'System.Title': tc.title,
      'System.Description': tc.description,
      'Microsoft.VSTS.TCM.Steps': `<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Execute test case: ${tc.title}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify expected behavior&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>`,
      'Microsoft.VSTS.Common.Priority': 2,
      'Safe-Trintech.ProductRelease': story.fields?.['Safe-Trintech.ProductRelease'],
      'Safe-Trintech.Component': story.fields?.['Safe-Trintech.Component'],
      'System.AreaPath': story.fields?.['System.AreaPath'], 
      'System.IterationPath': story.fields?.['System.IterationPath'],
      'Automation_Status': 'Planned',
      [workingTimeField]: '0.5'
    };

    const operations = Object.entries(fields).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    createdIds.push(result.id);
    console.log(` Created test case ${i + 1}: ${result.id} - ${tc.title}`);
  }
  
  console.log(`\n AUTOMATION COMPLETE! Created ${createdIds.length} test cases: ${createdIds.join(', ')}`);
  console.log(" Now add them to Suite 186125 manually or via Test API");
}

solveAutomationIssue();
