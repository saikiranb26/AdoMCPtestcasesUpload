import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function finalAutomationSolution() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log(" FINAL AUTOMATION ATTEMPT - Using direct approach");
    
    // Get our story for required fields
    const story = await witApi.getWorkItem(178371);
    console.log(" Got story 178371 fields");
    
    // Try creating with minimal required fields + default values
    const testCaseFields = {
      'System.WorkItemType': 'Test Case',
      'System.Title': 'Verify Error Handling and Edge Cases (Story 178371)',
      'System.Description': 'Automated test case: Verify that the application properly handles error conditions and edge cases during secure flag validation for session cookies.',
      'Microsoft.VSTS.TCM.Steps': '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Navigate to application login page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify secure flag is set on session cookies&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test error handling scenarios&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify application handles errors gracefully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>',
      'Microsoft.VSTS.Common.Priority': 2,
      'Safe-Trintech.ProductRelease': story.fields?.['Safe-Trintech.ProductRelease'],
      'Safe-Trintech.Component': story.fields?.['Safe-Trintech.Component'],
      'System.AreaPath': story.fields?.['System.AreaPath'],
      'System.IterationPath': story.fields?.['System.IterationPath'],
      'Automation_Status': 'Planned'
    };
    
    console.log(" Testing basic test case creation...");
    
    let operations = Object.entries(testCaseFields).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    try {
      const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
      console.log(` SUCCESS! Created test case: ${result.id}`);
      console.log(` URL: https://dev.azure.com/trintech-coe/Cadency/_workitems/edit/${result.id}`);
      
      // Create the other 3 test cases
      await createAllFourTestCases(witApi, project, testCaseFields, story);
      return;
      
    } catch (error: any) {
      console.log(` Basic creation failed: ${error.message}`);
      
      // If it mentions specific missing fields, try adding them
      if (error.message.includes("Estimated manual testing time")) {
        console.log("\n Trying with estimated time fields...");
        
        // Try adding common time estimation values
        const timeFields = [
          ['Microsoft.VSTS.Scheduling.Effort', '4'],           // 4 hours
          ['Microsoft.VSTS.Scheduling.OriginalEstimate', '4'], // 4 hours
          ['Microsoft.VSTS.Scheduling.RemainingWork', '4'],    // 4 hours 
        ];
        
        for (const [timeField, timeValue] of timeFields) {
          try {
            const testFieldsWithTime = {
              ...testCaseFields,
              [timeField]: timeValue
            };
            
            operations = Object.entries(testFieldsWithTime).map(([field, value]) => ({
              op: 'add',
              path: `/fields/${field}`,
              value: value
            }));
            
            const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
            console.log(` SUCCESS with ${timeField}! Created: ${result.id}`);
            
            // Create all 4 test cases using this working pattern
            await createAllFourTestCases(witApi, project, testFieldsWithTime, story);
            return;
            
          } catch (timeError: any) {
            console.log(` Failed with ${timeField}: ${timeError.message.substring(0, 80)}...`);
          }
        }
      }
    }
    
    console.log("\n All automation attempts failed. Manual upload required.");
    
  } catch (error: any) {
    console.error(' Fatal error:', error.message);
  }
}

async function createAllFourTestCases(witApi: any, project: string, workingFields: any, story: any) {
  const testCases = [
    {
      title: 'Verify Performance and Response Times (Story 178371)',
      description: 'Verify that secure flag implementation does not negatively impact application performance or response times.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Measure baseline performance without secure flags&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Implement secure flags and measure performance impact&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    },
    {
      title: 'Verify Cross-Browser Compatibility (Story 178371)', 
      description: 'Verify that secure flag behavior is consistent across different browsers and browser versions.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test secure flag behavior in Chrome, Firefox, Safari, Edge&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify consistent cookie security across browsers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    },
    {
      title: 'Verify No Regression in Existing Functionality (Story 178371)',
      description: 'Verify that implementing secure flags does not break or negatively impact existing application functionality.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Execute existing regression test suite&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify all existing functionality works with secure flags&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    }
  ];

  const createdTestCases = [];
  
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    
    const fieldsForThisTest = {
      ...workingFields,
      'System.Title': tc.title,
      'System.Description': tc.description,
      'Microsoft.VSTS.TCM.Steps': tc.steps
    };

    const operations = Object.entries(fieldsForThisTest).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    try {
      const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
      createdTestCases.push(result.id);
      console.log(` Created test case ${i + 2}/4: ${result.id} - ${tc.title}`);
    } catch (error: any) {
      console.log(` Failed to create test case ${i + 2}: ${error.message.substring(0, 80)}...`);
    }
  }
  
  console.log(`\n AUTOMATION COMPLETE! Created ${createdTestCases.length + 1} test cases total`);
  console.log(` Test Case IDs: ${createdTestCases.join(', ')}`);
  console.log(` Visit Azure DevOps to add them to Suite 186125`);
}

finalAutomationSolution();
