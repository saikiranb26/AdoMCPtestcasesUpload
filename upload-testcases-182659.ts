import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi.js';
import * as TestApi from 'azure-devops-node-api/TestApi.js';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv({ requirePlanAndSuite: true });
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    testPlanId: ado.testPlanId!,  // Provided via env
    suiteId: ado.suiteId!,        // Provided via env
    storyId: 182659      // Story 182659
};

const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

// Test cases for Story 182659 - Check Reconciliation Report Alignment Issues
const testCases = [
    {
        title: "182659 - Verify totals columns alignment between T-Recs and Match Output",
        description: "Verify that totals columns are properly aligned between T-Recs and Match Output in the Check Reconciliation Report for Truist to fix alignment mismatches.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Login to Cadency application and navigate to Check Reconciliation Report&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User successfully accesses Check Reconciliation Report page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Generate reconciliation report for Truist with T-Recs and Match Output data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays both T-Recs and Match Output sections with data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify totals columns in T-Recs section are properly aligned&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs totals columns display with correct alignment and formatting&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify totals columns in Match Output section align with T-Recs columns&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output totals columns are properly aligned with corresponding T-Recs columns&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "182659 - Verify column headers consistency between T-Recs and Match Output",
        description: "Verify that column headers are consistent and properly positioned between T-Recs and Match Output sections to eliminate alignment mismatches.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Access Check Reconciliation Report and generate report with Truist data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report is generated successfully with T-Recs and Match Output data&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Examine column headers in T-Recs section for proper labeling&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs section displays clear and properly labeled column headers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Examine column headers in Match Output section for consistency&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output section headers match and align with T-Recs headers&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify no missing or misaligned headers between sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All headers are present and properly aligned with no mismatches&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "182659 - Verify totals calculations accuracy between T-Recs and Match Output",
        description: "Verify that totals calculations are accurate and consistent between T-Recs and Match Output sections in the reconciliation report.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Generate Check Reconciliation Report with known test data for Truist&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report is generated with predefined test data for validation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify T-Recs totals calculations are mathematically correct&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;T-Recs totals match expected calculated values&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify Match Output totals calculations are mathematically correct&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match Output totals match expected calculated values&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Compare totals between T-Recs and Match Output for consistency&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Totals are consistent and properly aligned between both sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    },
    {
        title: "182659 - Verify report layout displays correctly without alignment issues",
        description: "Verify that the Check Reconciliation Report layout displays correctly and maintains proper column alignment across different screen resolutions.",
        steps: `<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Open Check Reconciliation Report in standard 1920x1080 resolution&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Report displays properly without horizontal scrolling or layout issues&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify column widths are appropriate and content is not truncated&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All column content is fully visible without truncation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test report display at different zoom levels (90%, 110%, 125%)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Column alignment is maintained at all tested zoom levels&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify visual alignment between T-Recs and Match Output sections&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Both sections are visually aligned with consistent spacing and formatting&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>`
    }
];

async function uploadTestCases() {
    try {
        console.log('🚀 Starting automated upload for Story 182659...');
        console.log(`📋 Story: Check Reconciliation Report — Totals Columns Alignment Mismatches`);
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
                    { op: 'add', path: '/fields/System.AreaPath', value: story.fields?.['System.AreaPath'] || CONFIG.project },
                    { op: 'add', path: '/fields/System.IterationPath', value: story.fields?.['System.IterationPath'] || `${CONFIG.project}\\Sprint 88` },
                    { op: 'add', path: '/fields/System.State', value: 'Design' },
                    { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: 1 },
                    { op: 'add', path: '/fields/Safe-Trintech.Component', value: 'Match' }, // Correct component for reconciliation
                    { op: 'add', path: '/fields/Safe-Trintech.ProductRelease', value: story.fields?.['Safe-Trintech.ProductRelease'] || 'Cadency Dallas' },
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
                            attributes: { comment: `Test case for reconciliation alignment story ${CONFIG.storyId}` }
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
            console.log(`• Story: 182659 - Check Reconciliation Report Alignment Mismatches`);
            console.log(`• Created ${createdTestCases.length} reconciliation test cases`);
            console.log(`• Added to Test Plan: ${CONFIG.testPlanId}`);
            console.log(`• Added to Test Suite: ${CONFIG.suiteId}`);
            console.log(`• Test Case IDs: ${createdTestCases.join(', ')}`);
            console.log(`• Component: Match (reconciliation reports)`);
            console.log(`• Focus: T-Recs vs Match Output alignment issues`);
            console.log(`\n🔗 View in Azure DevOps:`);
            console.log(`${CONFIG.organizationUrl}/${CONFIG.project}/_testPlans/execute?planId=${CONFIG.testPlanId}&suiteId=${CONFIG.suiteId}`);

        } else {
            console.log(`\n❌ No test cases were created successfully.`);
        }

    } catch (error: any) {
        console.error('❌ Upload failed:', error.message);
        if (error.statusCode === 401) {
            console.error('Authentication failed. Please check your PAT token.');
            console.error('Required permissions: Work Items (Read & Write), Test Management (Read & Write)');
        }
        if (error.statusCode === 403) {
            console.error('Access denied. Please check your permissions for the project and test plan.');
        }
    }
}

// Execute the upload
uploadTestCases().catch(console.error);
