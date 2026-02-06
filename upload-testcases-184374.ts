import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as fs from 'fs';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv({ requirePlanAndSuite: true });
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    testPlanId: ado.testPlanId!,
    suiteId: ado.suiteId!
};

const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

async function uploadTestCases() {
    try {
        console.log('🔗 Connecting to Azure DevOps...');
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        const witApi = await connection.getWorkItemTrackingApi();

        console.log('📖 Loading generated test cases...');
        // Use the test cases from our corrected VSTS format
        const testCases = [
            {
                title: "Block access to URLs for users with no permission - legacy pages",
                description: "Verify that users without proper permissions cannot access legacy pages through any method",
                steps: [
                    { action: "Login as a user without permission to access legacy pages", expected: "User is successfully logged in" },
                    { action: "Navigate to a legacy page URL directly via browser address bar", expected: "System blocks access and displays appropriate error message" },
                    { action: "Verify error message is clear and indicates lack of permission", expected: "Error message clearly states user does not have permission to access this page" },
                    { action: "Attempt to access legacy page through internal links or navigation", expected: "All access attempts are blocked consistently" }
                ]
            },
            {
                title: "Allow access to URLs for users with proper permission - legacy pages",
                description: "Verify that users with proper permissions can access and use legacy pages normally",
                steps: [
                    { action: "Login as a user with permission to access legacy pages", expected: "User is successfully logged in" },
                    { action: "Navigate to a legacy page URL directly via browser address bar", expected: "User successfully accesses the legacy page" },
                    { action: "Verify page content loads correctly and all functionality works", expected: "Legacy page displays properly with full functionality" },
                    { action: "Test navigation between legacy pages", expected: "User can navigate freely between permitted legacy pages" }
                ]
            },
            {
                title: "Verify permission configuration for legacy page access",
                description: "Verify that permission configuration works correctly and changes are properly audited",
                steps: [
                    { action: "Access permission configuration for legacy pages", expected: "Configuration interface is accessible" },
                    { action: "Verify permission settings for legacy page access are properly configured", expected: "Permission settings match security requirements" },
                    { action: "Test permission changes take effect immediately", expected: "Permission changes are applied without system restart" },
                    { action: "Verify audit logging of permission checks", expected: "All permission checks are logged for security audit" }
                ]
            },
            {
                title: "Handle edge cases and error scenarios for URL access blocking",
                description: "Verify that all edge cases are handled securely with proper error messages",
                steps: [
                    { action: "Test with session timeout during legacy page access attempt", expected: "System properly handles timeout and blocks access" },
                    { action: "Test with malformed URLs or injection attempts", expected: "System securely handles malformed requests" },
                    { action: "Verify behavior with cached pages or browser back button", expected: "Access remains blocked through all navigation methods" },
                    { action: "Test concurrent permission changes during access attempts", expected: "System handles concurrent changes gracefully" }
                ]
            }
        ];

        console.log(`🎯 Creating ${testCases.length} test cases in Azure DevOps...`);
        const testCaseIds: number[] = [];

        for (let i = 0; i < testCases.length; i++) {
            const testCase = testCases[i];
            console.log(`\n🔨 Creating Test Case ${i + 1}: ${testCase.title}`);

            // Format steps as HTML for Azure DevOps
            const stepsHtml = testCase.steps.map((step: any, index: number) => 
                `<step id="${index + 1}" type="ValidateStep">` +
                `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${step.action}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>` +
                `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${step.expected}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>` +
                `<description/></step>`
            ).join('');

            const stepsXml = `<steps id="0" last="${testCase.steps.length}">${stepsHtml}</steps>`;

            const workItemData = [
                { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
                { op: 'add', path: '/fields/System.Title', value: testCase.title },
                { op: 'add', path: '/fields/System.Description', value: testCase.description },
                { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: stepsXml },
                { op: 'add', path: '/fields/System.AreaPath', value: CONFIG.project },
                { op: 'add', path: '/fields/System.IterationPath', value: `${CONFIG.project}\\Sprint 87` },
                { op: 'add', path: '/fields/System.State', value: 'Design' },
                // Custom fields
                { op: 'add', path: '/fields/Estimated manual testing time', value: FIELD_MAPPINGS['Estimated manual testing time'] },
                { op: 'add', path: '/fields/New Priority', value: FIELD_MAPPINGS['New Priority'] },
                { op: 'add', path: '/fields/Automation_Status', value: FIELD_MAPPINGS['Automation_Status'] },
                { op: 'add', path: '/fields/Master Regression Suite', value: FIELD_MAPPINGS['Master Regression Suite'] },
                { op: 'add', path: '/fields/Test Category', value: FIELD_MAPPINGS['Test Category'] },
                // Link to user story
                { op: 'add', path: '/relations/-', value: {
                    rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
                    url: `${CONFIG.organizationUrl}/${CONFIG.project}/_apis/wit/workItems/184374`,
                    attributes: { comment: 'Test case for user story' }
                }}
            ];

            try {
                const result = await witApi.createWorkItem(
                    undefined,
                    workItemData,
                    CONFIG.project,
                    'Test Case'
                );

                const testCaseId = result.id!;
                testCaseIds.push(testCaseId);
                console.log(`✅ Created Test Case ID: ${testCaseId}`);
                
            } catch (error) {
                console.error(`❌ Error creating test case "${testCase.title}":`, error);
                // Continue with next test case
            }
        }

        if (testCaseIds.length > 0) {
            console.log(`\n🎯 Adding ${testCaseIds.length} test cases to Suite ${CONFIG.suiteId}...`);
            
            // Create PowerShell script for suite addition
            const scriptContent = `
$headers = @{
    'Authorization' = "Basic $([Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":${CONFIG.personalAccessToken}")))"
    'Content-Type' = 'application/json'
}

$org = 'trintech-coe'
$project = '${CONFIG.project}'
$testPlanId = ${CONFIG.testPlanId}
$suiteId = ${CONFIG.suiteId}
$testCaseIds = @(${testCaseIds.join(', ')})

Write-Host "🎯 Adding test cases to Suite $suiteId..." -ForegroundColor Green
Write-Host "Test Cases: $($testCaseIds -join ', ')"

foreach ($testCaseId in $testCaseIds) {
    try {
        Write-Host "➕ Adding test case $testCaseId..." -ForegroundColor Yellow
        
        $url = "https://dev.azure.com/$org/$project/_apis/test/Plans/$testPlanId/Suites/$suiteId/testcases" + "?api-version=6.0"
        $body = @"
[
    {
        "workItem": {
            "id": $testCaseId
        }
    }
]
"@
        
        $response = Invoke-RestMethod -Uri $url -Headers $headers -Method Post -Body $body
        Write-Host "✅ Successfully added test case $testCaseId to suite" -ForegroundColor Green
        
    } catch {
        Write-Host "❌ Failed to add test case $testCaseId : $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "🎉 SUITE ADDITION COMPLETE!" -ForegroundColor Green
Write-Host "🔗 Check your suite: https://dev.azure.com/trintech-coe/${CONFIG.project}/_testPlans/execute?planId=${CONFIG.testPlanId}&suiteId=${CONFIG.suiteId}" -ForegroundColor Cyan
`;

            fs.writeFileSync('./add-to-suite-temp.ps1', scriptContent);
            
            const { execSync } = require('child_process');
            try {
                execSync('powershell -ExecutionPolicy Bypass -File "./add-to-suite-temp.ps1"', { stdio: 'inherit' });
            } catch (error) {
                console.error('❌ Error adding to suite:', error);
            }
            
            fs.unlinkSync('./add-to-suite-temp.ps1');
        }

        console.log('\n🎉 TEST CASE AUTOMATION COMPLETE! 🎉');
        console.log(`✅ Successfully created ${testCaseIds.length} test cases for Story 184374`);
        console.log(`✅ Test Case IDs: ${testCaseIds.join(', ')}`);
        console.log(`🔗 View Suite: https://dev.azure.com/trintech-coe/${CONFIG.project}/_testPlans/execute?planId=${CONFIG.testPlanId}&suiteId=${CONFIG.suiteId}`);

    } catch (error) {
        console.error('❌ Upload failed:', error);
    }
}

uploadTestCases();
