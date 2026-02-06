import fetch from 'node-fetch';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv({ requirePlanAndSuite: true });
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    testPlanId: ado.testPlanId!,
    suiteId: ado.suiteId!,
    storyId: 184374
};

// Create basic auth header
const authHeader = 'Basic ' + Buffer.from(':' + CONFIG.personalAccessToken).toString('base64');

const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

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
</steps>`
    }
];

async function uploadTestCasesDirectAPI() {
    try {
        console.log('🚀 Starting REST API upload for Story 184374...');
        console.log(`📋 Story: Block access to URLs for users with no permission - legacy pages`);
        console.log(`🎯 Target: Test Plan ${CONFIG.testPlanId}, Suite ${CONFIG.suiteId}`);

        // Test authentication first
        console.log('🔗 Testing authentication...');
        const storyResponse = await fetch(`${CONFIG.organizationUrl}/${CONFIG.project}/_apis/wit/workitems/${CONFIG.storyId}?api-version=6.0`, {
            headers: { 'Authorization': authHeader }
        });

        if (!storyResponse.ok) {
            throw new Error(`Authentication failed: ${storyResponse.status}`);
        }

        const story: any = await storyResponse.json();
        console.log(`✅ Story found: ${story.fields['System.Title']}`);
        console.log(`📊 Component: ${story.fields['Safe-Trintech.Component']}`);
        console.log(`📊 Product Release: ${story.fields['Safe-Trintech.ProductRelease']}`);

        const createdTestCases: number[] = [];

        // Create test cases
        console.log(`\n📝 Creating ${testCases.length} test cases...`);
        
        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            console.log(`\n[${i + 1}/${testCases.length}] Creating: ${testCase.title}`);

            const workItemData = [
                { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
                { op: 'add', path: '/fields/System.Title', value: testCase.title },
                { op: 'add', path: '/fields/System.Description', value: testCase.description },
                { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: testCase.steps },
                { op: 'add', path: '/fields/System.AreaPath', value: story.fields['System.AreaPath'] },
                { op: 'add', path: '/fields/System.IterationPath', value: story.fields['System.IterationPath'] },
                { op: 'add', path: '/fields/System.State', value: 'Design' },
                { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: 1 },
                { op: 'add', path: '/fields/Safe-Trintech.Component', value: story.fields['Safe-Trintech.Component'] },
                { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields['Safe-Trintech.ProductRelease'] },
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

            try {
                const createResponse = await fetch(`${CONFIG.organizationUrl}/${CONFIG.project}/_apis/wit/workitems/$Test Case?api-version=6.0`, {
                    method: 'POST',
                    headers: {
                        'Authorization': authHeader,
                        'Content-Type': 'application/json-patch+json'
                    },
                    body: JSON.stringify(workItemData)
                });

                if (!createResponse.ok) {
                    const errorText = await createResponse.text();
                    throw new Error(`Failed to create test case: ${createResponse.status} - ${errorText}`);
                }

                const result: any = await createResponse.json();
                const testCaseId = result.id;
                createdTestCases.push(testCaseId);
                console.log(`✅ Created Test Case ID: ${testCaseId}`);

            } catch (error: any) {
                console.error(`❌ Failed to create test case: ${error.message}`);
            }
        }

        // Add test cases to suite
        if (createdTestCases.length > 0) {
            console.log(`\n🎯 Adding ${createdTestCases.length} test cases to Suite ${CONFIG.suiteId}...`);
            
            for (const testCaseId of createdTestCases) {
                try {
                    console.log(`Adding test case ${testCaseId} to suite...`);
                    
                    const addToSuiteResponse = await fetch(`${CONFIG.organizationUrl}/${CONFIG.project}/_apis/test/Plans/${CONFIG.testPlanId}/Suites/${CONFIG.suiteId}/testcases/${testCaseId}?api-version=6.0`, {
                        method: 'POST',
                        headers: { 'Authorization': authHeader }
                    });

                    if (!addToSuiteResponse.ok) {
                        const errorText = await addToSuiteResponse.text();
                        console.error(`❌ Failed to add test case ${testCaseId} to suite: ${addToSuiteResponse.status} - ${errorText}`);
                    } else {
                        console.log(`✅ Added test case ${testCaseId} to suite ${CONFIG.suiteId}`);
                    }
                    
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

        } else {
            console.log(`\n❌ No test cases were created successfully.`);
        }

    } catch (error: any) {
        console.error('❌ Upload failed:', error.message);
    }
}

uploadTestCasesDirectAPI().catch(console.error);
