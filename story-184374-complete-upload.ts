import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

interface TestCase {
  title: string;
  steps: string;
  priority: number;
}

const testCases: TestCase[] = [
  {
    title: "184374 - Block access to URLs for users with no permission - legacy pages",
    steps: "1. Login as a user without permission to access legacy pages|User is successfully logged in\n2. Navigate to a legacy page URL directly via browser address bar|System blocks access and displays appropriate error message\n3. Verify error message is clear and indicates lack of permission|Error message clearly states user does not have permission to access this page\n4. Attempt to access legacy page through internal links or navigation|All access attempts are blocked consistently",
    priority: 1
  },
  {
    title: "184374 - Allow access to URLs for users with proper permission - legacy pages", 
    steps: "1. Login as a user with permission to access legacy pages|User is successfully logged in\n2. Navigate to a legacy page URL directly via browser address bar|User successfully accesses the legacy page\n3. Verify page content loads correctly and all functionality works|Legacy page displays properly with full functionality\n4. Test navigation between legacy pages|User can navigate freely between permitted legacy pages",
    priority: 1
  },
  {
    title: "184374 - Verify permission configuration for legacy page access",
    steps: "1. Access permission configuration for legacy pages|Configuration interface is accessible\n2. Verify permission settings for legacy page access are properly configured|Permission settings match security requirements\n3. Test permission changes take effect immediately|Permission changes are applied without system restart\n4. Verify audit logging of permission checks|All permission checks are logged for security audit",
    priority: 2
  },
  {
    title: "184374 - Handle edge cases and error scenarios for URL access blocking",
    steps: "1. Test with session timeout during legacy page access attempt|System properly handles timeout and blocks access\n2. Test with malformed URLs or injection attempts|System securely handles malformed requests\n3. Verify behavior with cached pages or browser back button|Access remains blocked through all navigation methods\n4. Test concurrent permission changes during access attempts|System handles concurrent changes gracefully",
    priority: 2
  }
];

// Convert steps to Azure DevOps XML format
function convertToXmlSteps(steps: string): string {
  const stepLines = steps.split('\n');
  let stepId = 2;
  
  let xmlSteps = '<steps id="0">';
  
  for (const line of stepLines) {
    if (line.trim()) {
      const [action, expectedResult] = line.split('|');
      
      xmlSteps += `<step id="${stepId}" type="ActionStep">`;
      xmlSteps += `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${action.trim()}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>`;
      xmlSteps += `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${expectedResult.trim()}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>`;
      xmlSteps += `<description/></step>`;
      
      stepId++;
    }
  }
  
  xmlSteps += '</steps>';
  return xmlSteps;
}

async function createAndUploadTestCases() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    console.log('🚀 Starting test case creation and upload for Story 184374...');
    console.log(`Organization: ${org}`);
    console.log(`Project: ${project}`);
    console.log(`PAT length: ${pat.length} characters`);

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();

    const createdTestCaseIds: number[] = [];

    // Create test cases
    console.log(`\n📝 Creating ${testCases.length} test cases...`);
    
    for (let i = 0; i < testCases.length; i++) {
      const testCase = testCases[i];
      console.log(`\n[${i + 1}/${testCases.length}] Creating: ${testCase.title}`);

      try {
        const xmlSteps = convertToXmlSteps(testCase.steps);
        
        const workItemData = [
          { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
          { op: 'add', path: '/fields/System.Title', value: testCase.title },
          { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: xmlSteps },
          { op: 'add', path: '/fields/System.AreaPath', value: project },
          { op: 'add', path: '/fields/System.IterationPath', value: `${project}\\Sprint 88` },
          { op: 'add', path: '/fields/System.State', value: 'Design' },
          { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: testCase.priority },
          { op: 'add', path: '/fields/Safe-Trintech.Component', value: 'Close and Compliance' },
          { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: 'Cadency Dallas' },
          {
            op: 'add',
            path: '/relations/-',
            value: {
              rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
              url: `https://dev.azure.com/${org}/${project}/_apis/wit/workItems/184374`,
              attributes: { comment: 'Test case for user story 184374' }
            }
          }
        ];

        const result = await witApi.createWorkItem(
          undefined,
          workItemData,
          project,
          'Test Case'
        );

        if (result && result.id) {
          const testCaseId = result.id;
          createdTestCaseIds.push(testCaseId);
          console.log(`✅ Created Test Case ID: ${testCaseId}`);
        }

      } catch (error: any) {
        console.error(`❌ Failed to create test case: ${error.message}`);
        if (error.statusCode) {
          console.error(`Status Code: ${error.statusCode}`);
        }
        if (error.body) {
          console.error(`Error body:`, error.body);
        }
      }
    }

    // Add to suite if we created test cases successfully
    if (createdTestCaseIds.length > 0) {
      console.log(`\n🎯 Adding ${createdTestCaseIds.length} test cases to Suite 186849...`);
      
      const testApi = await connection.getTestApi();
      const testPlanId = 176304;
      const suiteId = 186849;
      
      console.log(`Target: Test Plan ${testPlanId}, Suite ${suiteId}`);

      for (const testCaseId of createdTestCaseIds) {
        try {
          console.log(`Adding test case ${testCaseId} to suite...`);
          
          await testApi.addTestCasesToSuite(project, testPlanId, suiteId, testCaseId.toString());
          
          console.log(`✅ Added test case ${testCaseId} to suite ${suiteId}`);
          
        } catch (error: any) {
          console.error(`❌ Failed to add test case ${testCaseId} to suite: ${error.message}`);
          if (error.statusCode) {
            console.error(`Status Code: ${error.statusCode}`);
          }
        }
      }

      console.log(`\n🎉 Upload completed successfully!`);
      console.log(`📊 Summary:`);
      console.log(`• Created ${createdTestCaseIds.length} test cases`);
      console.log(`• Added to Test Plan: ${testPlanId}`);
      console.log(`• Added to Test Suite: ${suiteId}`);
      console.log(`• Test Case IDs: ${createdTestCaseIds.join(', ')}`);
      console.log(`\n🔗 View in Azure DevOps:`);
      console.log(`https://dev.azure.com/${org}/${project}/_testPlans/execute?planId=${testPlanId}&suiteId=${suiteId}`);

    } else {
      console.log(`\n❌ No test cases were created successfully.`);
    }

  } catch (error: any) {
    console.error('❌ Upload failed:', error.message);
    if (error.statusCode === 401) {
      console.error('Authentication failed. Please check your PAT token permissions.');
      console.error('Required permissions: Work Items (Read & Write), Test Management (Read & Write)');
    }
  }
}

// Run the upload
createAndUploadTestCases().catch(console.error);