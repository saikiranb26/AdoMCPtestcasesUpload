import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as TestApi from 'azure-devops-node-api/TestApi';
import * as fs from 'fs';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv({ requirePlanAndSuite: true });
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    testPlanId: ado.testPlanId!,
    suiteId: ado.suiteId!,
    storyId: 178371
};

// Required field mappings including the missing Estimated manual testing time
const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

async function fixUploadWithRequiredFields() {
    try {
        console.log('🔗 Connecting to Azure DevOps...');
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        const witApi = await connection.getWorkItemTrackingApi();
        const testApi = await connection.getTestApi();

        // Read the generated test cases
        const testCasesFile = 'generated-testcases/testcases_178371_1767266547389.json';
        if (!fs.existsSync(testCasesFile)) {
            throw new Error(`Test cases file not found: ${testCasesFile}`);
        }

        const data = JSON.parse(fs.readFileSync(testCasesFile, 'utf8'));
        const testCases = data.testCases;

        console.log(`📋 Found ${testCases.length} test cases to upload`);
        console.log(`🎯 Target: Test Plan ${CONFIG.testPlanId}, Suite ${CONFIG.suiteId}`);

        const results = [];

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            console.log(`[${i + 1}/${testCases.length}] Creating: "${testCase.title}"`);

            try {
                // Convert test case steps to Azure DevOps XML format
                const stepsXml = `<steps id="0">
                    <step id="2" type="ActionStep">
                        <parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${testCase.steps[0] || 'Execute test scenario'}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
                        <parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${testCase.expectedResult || 'Verify expected behavior'}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
                        <description/>
                    </step>
                </steps>`;

                const operations = [
                    { op: 'add', path: '/fields/System.Title', value: testCase.title },
                    { op: 'add', path: '/fields/System.Description', value: testCase.preconditions || 'Test case created from user story 178371' },
                    { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: stepsXml },
                    { op: 'add', path: '/fields/System.AreaPath', value: 'Cadency\\Match' },
                    { op: 'add', path: '/fields/System.IterationPath', value: 'Cadency\\Sprint 88' },
                    { op: 'add', path: '/fields/System.State', value: 'Design' },
                    { op: 'add', path: '/fields/Microsoft.VSTS.Common.Priority', value: 2 },
                    // Add the required fields with proper values
                    { op: 'add', path: '/fields/Estimated manual testing time', value: FIELD_MAPPINGS['Estimated manual testing time'] },
                    { op: 'add', path: '/fields/New Priority', value: FIELD_MAPPINGS['New Priority'] },
                    { op: 'add', path: '/fields/Automation_Status', value: FIELD_MAPPINGS['Automation_Status'] },
                    { op: 'add', path: '/fields/Master Regression Suite', value: FIELD_MAPPINGS['Master Regression Suite'] },
                    { op: 'add', path: '/fields/Test Category', value: FIELD_MAPPINGS['Test Category'] }
                ];

                const workItem = await witApi.createWorkItem(undefined, operations, CONFIG.project, 'Test Case');
                
                if (workItem.id) {
                    console.log(`  ✅ Created test case: ${workItem.id}`);
                    
                    // Add to test suite
                    try {
                        await testApi.addTestCasesToSuite(CONFIG.project, CONFIG.testPlanId, CONFIG.suiteId, workItem.id.toString());
                        console.log(`  📋 Added to suite ${CONFIG.suiteId}`);
                        
                        results.push({
                            title: testCase.title,
                            id: workItem.id,
                            status: 'Success'
                        });
                    } catch (suiteError: any) {
                        console.log(`  ⚠️  Test case created but failed to add to suite: ${suiteError.message}`);
                        results.push({
                            title: testCase.title,
                            id: workItem.id,
                            status: 'Created but not in suite'
                        });
                    }
                } else {
                    throw new Error('Work item creation returned no ID');
                }
            } catch (error: any) {
                console.log(`  ❌ Failed: ${error.message}`);
                results.push({
                    title: testCase.title,
                    id: null,
                    status: `Failed: ${error.message}`,
                    error: error.message
                });
            }
        }

        // Summary
        console.log('\n================================================================================');
        console.log('🎯 UPLOAD COMPLETE - SUMMARY REPORT');
        console.log('================================================================================');

        const successful = results.filter(r => r.status === 'Success');
        const failed = results.filter(r => r.status.startsWith('Failed'));

        console.log(`\n📊 Upload Statistics:`);
        console.log(`   Total Test Cases: ${testCases.length}`);
        console.log(`   Successful: ${successful.length}`);
        console.log(`   Failed: ${failed.length}`);
        console.log(`   Success Rate: ${Math.round((successful.length / testCases.length) * 100)}%`);

        console.log(`\n🎯 Target Location:`);
        console.log(`   Test Plan ID: ${CONFIG.testPlanId}`);
        console.log(`   Suite ID: ${CONFIG.suiteId}`);

        if (successful.length > 0) {
            console.log(`\n✅ Successful Uploads:`);
            successful.forEach(r => {
                console.log(`   ${r.id}: "${r.title}"`);
            });
        }

        if (failed.length > 0) {
            console.log(`\n❌ Failed Uploads:`);
            failed.forEach(r => {
                console.log(`   "${r.title}" - ${r.status}`);
            });
        }

        console.log(`\n🔗 Next Steps:`);
        console.log(`   1. Visit: https://dev.azure.com/trintech-coe/_testPlans`);
        console.log(`   2. Open Test Plan ${CONFIG.testPlanId}`);
        console.log(`   3. Navigate to suite ${CONFIG.suiteId}`);
        console.log(`   4. Verify ${successful.length} test cases are present`);
        console.log(`   5. Review test case details and make any final adjustments`);

        console.log('\n🎉 Upload completed via REST API.');
        console.log('================================================================================');

    } catch (error: any) {
        console.error('❌ Upload failed:', error.message);
        if (error.message.includes('TF401320')) {
            console.log('\n💡 This appears to be a field validation error.');
            console.log('   The upload script has been updated with required fields.');
        }
    }
}

if (require.main === module) {
    fixUploadWithRequiredFields();
}
