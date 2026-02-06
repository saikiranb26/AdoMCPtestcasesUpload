import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as TestApi from 'azure-devops-node-api/TestApi';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv({ requirePlanAndSuite: true });
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    testPlanId: ado.testPlanId!,  // Provided via env
    suiteId: ado.suiteId!,        // Provided via env
    storyId: 184374      // Story ID
};

const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

// Test cases for Story 184374 - Block access to URLs for users with no permission - legacy pages
const testCases = [
    {
        title: "184374 - Block access to URLs for users with no permission - legacy pages",
        description: "Verify that users without proper permissions are blocked from accessing legacy pages through direct URL navigation.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Login as a user without permission to access legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User is successfully logged in&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Navigate to a legacy page URL directly via browser address bar&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System blocks access and displays appropriate error message&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify error message is clear and indicates lack of permission&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Error message clearly states user does not have permission to access this page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Attempt to access legacy page through internal links or navigation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All access attempts are blocked consistently&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "184374 - Allow access to URLs for users with proper permission - legacy pages",
        description: "Verify that users with proper permissions can successfully access legacy pages through direct URL navigation.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Login as a user with permission to access legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User is successfully logged in&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Navigate to a legacy page URL directly via browser address bar&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User successfully accesses the legacy page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify page content loads correctly and all functionality works&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Legacy page displays properly with full functionality&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Test navigation between legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User can navigate freely between permitted legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "184374 - Verify permission configuration for legacy page access",
        description: "Verify that permission settings for legacy page access are properly configured and can be managed effectively.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Access permission configuration for legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Configuration interface is accessible&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify permission settings for legacy page access are properly configured&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Permission settings match security requirements&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test permission changes take effect immediately&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Permission changes are applied without system restart&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify audit logging of permission checks&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All permission checks are logged for security audit&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "184374 - Handle edge cases and error scenarios for URL access blocking",
        description: "Verify that the system properly handles various edge cases and error scenarios when blocking URL access.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test with session timeout during legacy page access attempt&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System properly handles timeout and blocks access&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test with malformed URLs or injection attempts&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System securely handles malformed requests&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify behavior with cached pages or browser back button&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Access remains blocked through all navigation methods&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Test concurrent permission changes during access attempts&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System handles concurrent changes gracefully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    }
];

async function uploadTestCases() {
    try {
        console.log('🚀 Starting automated upload for Story 184374...');
        console.log(`📋 Story: Block access to URLs for users with no permission - legacy pages`);
        console.log(`🎯 Target: Test Plan ${CONFIG.testPlanId}, Suite ${CONFIG.suiteId}`);
        
        console.log('🔗 Connecting to Azure DevOps...');
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        
        const witApi = await connection.getWorkItemTrackingApi();
        const testApi = await connection.getTestApi();

        console.log('🔍 Retrieving story metadata...');
        const story = await witApi.getWorkItem(CONFIG.storyId);
        console.log(`✅ Story found: ${story.fields?.['System.Title']}`);

        const createdTestCases: number[] = [];

        console.log(`\n📝 Creating ${testCases.length} test cases...`);
        
        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            console.log(`\n[${i + 1}/${testCases.length}] Creating: ${testCase.title}`);

            try {
                const workItemData = [
                    { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
                    { op: 'add', path: '/fields/System.Title', value: testCase.title },
                    { op: 'add', path: '/fields/System.Description', value: testCase.description },
                    { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: testCase.steps },
                    { op: 'add', path: '/fields/System.AreaPath', value: 'Cadency\\Close and Compliance' },
                    { op: 'add', path: '/fields/System.IterationPath', value: 'Cadency\\Sprint 88' },
                    { op: 'add', path: '/fields/System.State', value: 'Design' },
                    { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: 1 },
                    { op: 'add', path: '/fields/Safe-Trintech.Component', value: 'Close' },
                    { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: 'Cadency Dallas' },
                    ...Object.entries(FIELD_MAPPINGS).map(([field, value]) => ({
                        op: 'add',
                        path: `/fields/${field}`,
                        value: value
                    })),
                    {
                        op: 'add',
                        path: '/relations/-',
                        value: {
                            rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
                            url: `${CONFIG.organizationUrl}/${CONFIG.project}/_apis/wit/workItems/${CONFIG.storyId}`,
                            attributes: { comment: `Test case for story ${CONFIG.storyId}` }
                        }
                    }
                ];

                const result = await witApi.createWorkItem(
                    undefined,
                    workItemData,
                    CONFIG.project,
                    'Test Case'
                );

                if (result && result.id) {
                    const testCaseId = result.id;
                    createdTestCases.push(testCaseId);
                    console.log(`✅ Created Test Case ID: ${testCaseId}`);
                }

            } catch (error: any) {
                console.error(`❌ Failed to create test case: ${error.message}`);
                if (error.statusCode) {
                    console.error(`Status Code: ${error.statusCode}`);
                }
            }
        }

        // Add test cases to suite
        if (createdTestCases.length > 0) {
            console.log(`\n🎯 Adding ${createdTestCases.length} test cases to Suite ${CONFIG.suiteId}...`);
            
            for (const testCaseId of createdTestCases) {
                try {
                    console.log(`Adding test case ${testCaseId} to suite...`);
                    
                    await testApi.addTestCasesToSuite(
                        CONFIG.project,
                        CONFIG.testPlanId,
                        CONFIG.suiteId,
                        testCaseId.toString()
                    );
                    
                    console.log(`✅ Added test case ${testCaseId} to suite ${CONFIG.suiteId}`);
                    
                } catch (error: any) {
                    console.error(`❌ Failed to add test case ${testCaseId} to suite: ${error.message}`);
                }
            }

            console.log(`\n🎉 Upload completed successfully!`);
            console.log(`📊 Summary:`);
            console.log(`• Story: 184374 - Block access to URLs for users with no permission - legacy pages`);
            console.log(`• Created ${createdTestCases.length} test cases`);
            console.log(`• Added to Test Plan: ${CONFIG.testPlanId}`);
            console.log(`• Added to Test Suite: ${CONFIG.suiteId}`);
            console.log(`• Test Case IDs: ${createdTestCases.join(', ')}`);
            console.log(`\n🔗 View in Azure DevOps:`);
            console.log(`${CONFIG.organizationUrl}/${CONFIG.project}/_testPlans/execute?planId=${CONFIG.testPlanId}&suiteId=${CONFIG.suiteId}`);

        } else {
            console.log(`\n❌ No test cases were created successfully.`);
        }

    } catch (error: any) {
        console.error('❌ Upload failed:', error.message);
        if (error.statusCode === 401) {
            console.error('Authentication failed. Please check your PAT token.');
        }
        if (error.statusCode === 403) {
            console.error('Access denied. Please check your permissions.');
        }
    }
}

// Execute the upload
uploadTestCases().catch(console.error);
