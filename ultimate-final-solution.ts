import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function completeAutomationWithCorrectField() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log(" FINAL AUTOMATION - Using exact field from screenshot");
    
    const story = await witApi.getWorkItem(178371);
    console.log(" Got story 178371 fields");
    
    // Using the EXACT field name from your screenshot
    const testCaseFields = {
      'System.WorkItemType': 'Test Case',
      'System.Title': 'Verify Error Handling and Edge Cases',
      'System.Description': 'Verify that the application properly handles error conditions and edge cases during secure flag validation for session cookies.',
      'Microsoft.VSTS.TCM.Steps': '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Navigate to the application login page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Login page loads successfully and secure flags are set&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test various error conditions and edge cases&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Application handles errors gracefully without compromising security&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>',
      'New Priority': 'High',
      'Safe-Trintech.ProductRelease': story.fields?.['Safe-Trintech.ProductRelease'],
      'Safe-Trintech.Component': story.fields?.['Safe-Trintech.Component'], 
      'System.AreaPath': story.fields?.['System.AreaPath'],
      'System.IterationPath': story.fields?.['System.IterationPath'],
      'Automation_Status': 'Planned',
      'Estimated manual testing time': 5,  // From your screenshot
      'Master Regression Suite': true,      // From your screenshot  
      'Test Category': 'No selection made'  // From your screenshot
    };

    console.log(" Creating first test case with all correct fields...");
    
    const operations = Object.entries(testCaseFields).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    
    console.log(` SUCCESS! Created test case: ${result.id}`);
    console.log(` URL: https://dev.azure.com/trintech-coe/Cadency/_workitems/edit/${result.id}`);
    
    // Now create all 4 test cases for Story 178371
    console.log("\n Creating all 4 test cases for Story 178371...");
    const allTestCases = await createAllTestCasesComplete(witApi, project, story);
    
    console.log(`\n COMPLETE AUTOMATION SUCCESS! `);
    console.log(` Created test cases: ${allTestCases.join(', ')}`);
    console.log(` Story: 178371 - PEN TEST - Secure Flag Not Set On Session Cookies`);
    console.log(` Target Suite: 186125`);
    console.log(`\n Next: Add these test case IDs to Suite 186125 in Azure DevOps`);
    
  } catch (error: any) {
    console.error(' Error:', error.message);
  }
}

async function createAllTestCasesComplete(witApi: any, project: string, story: any) {
  const testCases = [
    {
      title: 'Verify Error Handling and Edge Cases',
      description: 'Verify that the application properly handles error conditions and edge cases during secure flag validation for session cookies.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Navigate to application and trigger error conditions&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Application handles errors without compromising cookie security&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    },
    {
      title: 'Verify Performance and Response Times',
      description: 'Verify that secure flag implementation does not negatively impact application performance or response times.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Measure performance before and after secure flag implementation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Performance impact is within acceptable limits&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    },
    {
      title: 'Verify Cross-Browser Compatibility', 
      description: 'Verify that secure flag behavior is consistent across different browsers and browser versions.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test secure flag behavior in Chrome, Firefox, Safari, Edge&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Secure flags work consistently across all browsers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    },
    {
      title: 'Verify No Regression in Existing Functionality',
      description: 'Verify that implementing secure flags does not break or negatively impact existing application functionality.',
      steps: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Execute full regression test suite with secure flags enabled&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All existing functionality works without issues&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
    }
  ];

  const createdIds = [];
  
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    
    const fields = {
      'System.WorkItemType': 'Test Case',
      'System.Title': tc.title,
      'System.Description': tc.description,
      'Microsoft.VSTS.TCM.Steps': tc.steps,
      'New Priority': 'High',
      'Safe-Trintech.ProductRelease': story.fields?.['Safe-Trintech.ProductRelease'],
      'Safe-Trintech.Component': story.fields?.['Safe-Trintech.Component'],
      'System.AreaPath': story.fields?.['System.AreaPath'],
      'System.IterationPath': story.fields?.['System.IterationPath'],
      'Automation_Status': 'Planned',
      'Estimated manual testing time': 5,
      'Master Regression Suite': true,
      'Test Category': 'No selection made'
    };

    const operations = Object.entries(fields).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    createdIds.push(result.id);
    console.log(` Created test case ${i + 1}/4: ${result.id} - ${tc.title}`);
  }
  
  return createdIds;
}

completeAutomationWithCorrectField();



