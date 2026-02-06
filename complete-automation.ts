import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function copyWorkingStructure() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    console.log(" COPYING from working test case structure...");
    
    // Find any existing test case
    const wiql = {
      query: "SELECT TOP 1 [System.Id] FROM WorkItems WHERE [System.WorkItemType] = 'Test Case' AND [System.TeamProject] = 'Cadency'"
    };
    
    const queryResult = await witApi.queryByWiql(wiql);
    if (!queryResult.workItems || queryResult.workItems.length === 0) {
      throw new Error("No test cases found to copy from");
    }
    
    const sourceTestCaseId = queryResult.workItems[0].id!;
    console.log(` Found source test case: ${sourceTestCaseId}`);
    
    // Get the source test case with all fields
    const sourceTestCase = await witApi.getWorkItem(sourceTestCaseId);
    
    // Get our story for required fields
    const story = await witApi.getWorkItem(178371);
    
    console.log(" Copying field structure...");
    
    // Create new test case by copying structure but changing key fields
    const fieldsToCreate: { [key: string]: any } = {
      'System.WorkItemType': 'Test Case',
      'System.Title': 'API Automation - Verify Error Handling and Edge Cases',
      'System.Description': 'Test case created via API automation for secure flag validation (Story 178371)',
    };
    
    // Copy story-specific fields
    fieldsToCreate['Safe-Trintech.ProductRelease'] = story.fields?.['Safe-Trintech.ProductRelease'];
    fieldsToCreate['Safe-Trintech.Component'] = story.fields?.['Safe-Trintech.Component'];
    fieldsToCreate['System.AreaPath'] = story.fields?.['System.AreaPath'];
    fieldsToCreate['System.IterationPath'] = story.fields?.['System.IterationPath'];
    
    // Copy specific fields from source test case that might be required
    const fieldsToCopy = [
      'Microsoft.VSTS.Common.Priority',
      'Microsoft.VSTS.TCM.Steps',
      'Automation_Status',
      'Microsoft.VSTS.TCM.AutomationStatus'
    ];
    
    for (const fieldName of fieldsToCopy) {
      if (sourceTestCase.fields?.[fieldName] !== undefined) {
        fieldsToCreate[fieldName] = sourceTestCase.fields[fieldName];
        console.log(` Copied: ${fieldName} = ${sourceTestCase.fields[fieldName]}`);
      }
    }
    
    // Copy ALL custom/non-system fields that might be required
    Object.keys(sourceTestCase.fields || {}).forEach(fieldName => {
      if (!fieldName.startsWith('System.') && 
          !fieldName.startsWith('Microsoft.VSTS.Common.') &&
          !fieldName.startsWith('Microsoft.VSTS.TCM.') &&
          !fieldsToCopy.includes(fieldName) &&
          !fieldsToCreate[fieldName]) {
        
        const value = sourceTestCase.fields![fieldName];
        if (value !== null && value !== undefined) {
          fieldsToCreate[fieldName] = value;
          console.log(` Auto-copied custom field: ${fieldName} = ${value}`);
        }
      }
    });
    
    // Add basic steps
    fieldsToCreate['Microsoft.VSTS.TCM.Steps'] = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigate to application and test secure cookie flag behavior&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify secure flag is set correctly on session cookies&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>';
    
    // Set automation status
    fieldsToCreate['Automation_Status'] = 'Planned';
    
    console.log(`\n Creating test case with ${Object.keys(fieldsToCreate).length} fields...`);
    
    const operations = Object.entries(fieldsToCreate).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    
    console.log(` SUCCESS! Created test case: ${result.id}`);
    console.log(` URL: https://dev.azure.com/trintech-coe/Cadency/_workitems/edit/${result.id}`);
    
    // Now create the remaining 3 test cases
    console.log("\n Creating remaining 3 test cases...");
    await createRemainingTestCases(witApi, project, fieldsToCreate);
    
  } catch (error: any) {
    console.error(' Error:', error.message);
    
    // If it still fails, show what fields we tried to use
    console.log("\n Debug: Fields we attempted to use:");
    // We'll add debug info here if needed
  }
}

async function createRemainingTestCases(witApi: any, project: string, templateFields: any) {
  const testCases = [
    {
      title: 'API Automation - Verify Performance and Response Times',
      description: 'Verify that secure flag implementation does not impact performance (Story 178371)'
    },
    {
      title: 'API Automation - Verify Cross-Browser Compatibility', 
      description: 'Verify secure flag behavior across different browsers (Story 178371)'
    },
    {
      title: 'API Automation - Verify No Regression in Existing Functionality',
      description: 'Verify no breaking changes from secure flag implementation (Story 178371)'
    }
  ];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    
    const fieldsToCreate = {
      ...templateFields,
      'System.Title': tc.title,
      'System.Description': tc.description,
      'Microsoft.VSTS.TCM.Steps': `<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${tc.title}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify expected behavior for Story 178371&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>`
    };

    const operations = Object.entries(fieldsToCreate).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    const result = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    console.log(` Created test case ${i + 2}: ${result.id} - ${tc.title}`);
  }
  
  console.log("\n FULL AUTOMATION COMPLETE! All 4 test cases created successfully!");
}

copyWorkingStructure();

