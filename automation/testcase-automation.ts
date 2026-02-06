import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';
import { getAdoEnv } from '../scripts/ado-env';

const ado = getAdoEnv({ requirePlanAndSuite: true });
// Configuration - Update these values as needed
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    testPlanId: ado.testPlanId!,
    defaultSuiteId: ado.suiteId!, // Provided via env
    outputDir: './generated-testcases'
};

// Azure DevOps Field Mappings (Exact field names - DO NOT CHANGE)
const FIELD_MAPPINGS = {
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Automation_Status': 'Planned', 
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
};

interface GeneratedTestCase {
    title: string;
    steps: Array<{ action: string; expected: string }>;
    priority: string;
    description: string;
}

class TestCaseAutomation {
    private connection: azdev.WebApi;
    private witApi!: WorkItemTrackingApi.IWorkItemTrackingApi;

    constructor() {
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        this.connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
    }

    async initialize() {
        this.witApi = await this.connection.getWorkItemTrackingApi();
        console.log(' Connected to Azure DevOps');
    }

    async fetchUserStory(storyId: number) {
        try {
            console.log(` Fetching User Story ${storyId}...`);
            
            const workItem = await this.witApi.getWorkItem(storyId, undefined, undefined, undefined, CONFIG.project);
            
            if (!workItem || !workItem.fields) {
                throw new Error(`User Story ${storyId} not found`);
            }

            console.log(` Found: ${workItem.fields['System.Title']}`);
            
            return {
                id: storyId,
                title: workItem.fields['System.Title'] || '',
                description: workItem.fields['System.Description'] || '',
                acceptanceCriteria: workItem.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || ''
            };
        } catch (error) {
            console.error(` Error fetching story ${storyId}:`, error);
            throw error;
        }
    }

    generateComprehensiveTestCases(story: any): GeneratedTestCase[] {
        console.log(' Generating comprehensive test cases...');
        
        const testCases: GeneratedTestCase[] = [];
        const baseTitle = story.title.replace(/^(PEN TEST - |PENTEST - )/i, '').trim();

        // Core Functionality Test
        testCases.push({
            title: `${baseTitle} - Core Functionality Validation`,
            description: `Validate the core security functionality for: ${story.title}`,
            priority: 'High',
            steps: [
                {
                    action: 'Navigate to the application login page',
                    expected: 'Login page loads successfully'
                },
                {
                    action: 'Enter valid credentials and authenticate',
                    expected: 'User is successfully logged in and session is established'
                },
                {
                    action: 'Use browser developer tools to inspect HTTP headers and cookies',
                    expected: 'Session cookies are visible in the browser storage'
                },
                {
                    action: 'Verify that session cookies have the Secure flag set',
                    expected: 'All session cookies display "Secure: true" in developer tools'
                },
                {
                    action: 'Attempt to access the application over HTTP (non-secure)',
                    expected: 'Session cookies are not transmitted over HTTP connections'
                }
            ]
        });

        // Security Validation Test
        testCases.push({
            title: `${baseTitle} - Security Implementation Testing`,
            description: `Comprehensive security validation for: ${story.title}`,
            priority: 'High',
            steps: [
                {
                    action: 'Establish HTTPS connection to the application',
                    expected: 'Secure HTTPS connection is established successfully'
                },
                {
                    action: 'Login and inspect all cookies set during authentication',
                    expected: 'Multiple cookies are set including session identifiers'
                },
                {
                    action: 'Verify each cookie has appropriate security flags (Secure, HttpOnly, SameSite)',
                    expected: 'All session-related cookies have Secure flag enabled'
                },
                {
                    action: 'Test cookie behavior in mixed content scenarios (HTTPS page with HTTP resources)',
                    expected: 'Secure cookies are not exposed to non-secure contexts'
                },
                {
                    action: 'Validate cookie transmission only occurs over encrypted connections',
                    expected: 'Cookies with Secure flag are only sent via HTTPS'
                }
            ]
        });

        // Edge Cases Test
        testCases.push({
            title: `${baseTitle} - Edge Case and Browser Compatibility`,
            description: `Edge case testing and cross-browser validation for: ${story.title}`,
            priority: 'Medium',
            steps: [
                {
                    action: 'Test cookie behavior across different browsers (Chrome, Firefox, Safari, Edge)',
                    expected: 'Secure flag is consistently respected across all browsers'
                },
                {
                    action: 'Test application behavior when HTTP connections are attempted',
                    expected: 'Application redirects HTTP to HTTPS or blocks insecure access'
                },
                {
                    action: 'Verify cookie behavior during session timeout scenarios',
                    expected: 'Expired secure cookies are properly cleared from browser storage'
                },
                {
                    action: 'Test cookie security in iframe and embedded content scenarios',
                    expected: 'Secure cookies maintain protection even in embedded contexts'
                },
                {
                    action: 'Validate cookie behavior during page refresh and navigation',
                    expected: 'Secure cookies persist correctly through normal application usage'
                }
            ]
        });

        // Compliance and Regression Test
        testCases.push({
            title: `${baseTitle} - Compliance and Regression Validation`,
            description: `Regulatory compliance and regression testing for: ${story.title}`,
            priority: 'High',
            steps: [
                {
                    action: 'Document current cookie security implementation',
                    expected: 'All cookies are properly documented with security attributes'
                },
                {
                    action: 'Verify compliance with OWASP security guidelines for session management',
                    expected: 'Implementation meets OWASP Session Management standards'
                },
                {
                    action: 'Test integration with existing security monitoring tools',
                    expected: 'Security tools can properly validate cookie security implementation'
                },
                {
                    action: 'Perform regression testing on existing functionality after security updates',
                    expected: 'All existing features work normally with enhanced cookie security'
                },
                {
                    action: 'Validate that security fix does not impact user experience or performance',
                    expected: 'Application performance and usability remain optimal'
                }
            ]
        });

        console.log(` Generated ${testCases.length} comprehensive test cases`);
        return testCases;
    }

    async createTestCase(testCase: GeneratedTestCase, storyId: number): Promise<number> {
        try {
            // Format steps as HTML for Azure DevOps
            const stepsHtml = testCase.steps.map((step, index) => 
                `<step id="${index + 1}" type="ValidateStep">` +
                `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${step.action}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>` +
                `<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;${step.expected}&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>` +
                `<description/></step>`
            ).join('');

            const stepsXml = `<steps id="0" last="${testCase.steps.length}">${stepsHtml}</steps>`;

            // Create work item with exact field names
            const workItemData = [
                { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
                { op: 'add', path: '/fields/System.Title', value: testCase.title },
                { op: 'add', path: '/fields/System.Description', value: testCase.description },
                { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: stepsXml },
                { op: 'add', path: '/fields/System.AreaPath', value: CONFIG.project },
                { op: 'add', path: '/fields/System.IterationPath', value: `${CONFIG.project}\\Sprint 87` },
                { op: 'add', path: '/fields/System.State', value: 'Design' },
                // Exact custom field names from screenshots
                { op: 'add', path: '/fields/Estimated manual testing time', value: FIELD_MAPPINGS['Estimated manual testing time'] },
                { op: 'add', path: '/fields/New Priority', value: FIELD_MAPPINGS['New Priority'] },
                { op: 'add', path: '/fields/Automation_Status', value: FIELD_MAPPINGS['Automation_Status'] },
                { op: 'add', path: '/fields/Master Regression Suite', value: FIELD_MAPPINGS['Master Regression Suite'] },
                { op: 'add', path: '/fields/Test Category', value: FIELD_MAPPINGS['Test Category'] },
                // Link to the user story
                { op: 'add', path: '/relations/-', value: {
                    rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
                    url: `${CONFIG.organizationUrl}/${CONFIG.project}/_apis/wit/workItems/${storyId}`,
                    attributes: { comment: 'Test case for user story' }
                }}
            ];

            console.log(` Creating test case: ${testCase.title}`);
            
            const result = await this.witApi.createWorkItem(
                undefined,
                workItemData,
                CONFIG.project,
                'Test Case'
            );

            const testCaseId = result.id!;
            console.log(` Created Test Case ID: ${testCaseId}`);
            
            return testCaseId;
        } catch (error) {
            console.error(` Error creating test case "${testCase.title}":`, error);
            throw error;
        }
    }

    async saveToFiles(testCases: GeneratedTestCase[], storyId: number): Promise<string[]> {
        const timestamp = Date.now();
        const baseFilename = `testcases_${storyId}_${timestamp}`;
        
        // Ensure output directory exists
        if (!fs.existsSync(CONFIG.outputDir)) {
            fs.mkdirSync(CONFIG.outputDir, { recursive: true });
        }

        const files = [];

        // Save as JSON
        const jsonFile = path.join(CONFIG.outputDir, `${baseFilename}.json`);
        fs.writeFileSync(jsonFile, JSON.stringify(testCases, null, 2));
        files.push(jsonFile);

        // Save as Markdown
        const mdFile = path.join(CONFIG.outputDir, `${baseFilename}.md`);
        let markdown = `# Test Cases for User Story ${storyId}\n\n`;
        
        testCases.forEach((tc, index) => {
            markdown += `## Test Case ${index + 1}: ${tc.title}\n\n`;
            markdown += `**Description:** ${tc.description}\n\n`;
            markdown += `**Priority:** ${tc.priority}\n\n`;
            markdown += `### Test Steps:\n\n`;
            
            tc.steps.forEach((step, stepIndex) => {
                markdown += `${stepIndex + 1}. **Action:** ${step.action}\n`;
                markdown += `   **Expected:** ${step.expected}\n\n`;
            });
            
            markdown += `---\n\n`;
        });

        fs.writeFileSync(mdFile, markdown);
        files.push(mdFile);

        // Save as Excel
        const excelFile = path.join(CONFIG.outputDir, `${baseFilename}.xlsx`);
        const excelData = this.generateExcelData(testCases, storyId);
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(excelData);
        
        // Set column widths
        const colWidths = [
            { wch: 5 },   // Test Case ID
            { wch: 50 },  // Title
            { wch: 30 },  // Description
            { wch: 10 },  // Priority
            { wch: 5 },   // Step #
            { wch: 60 },  // Action
            { wch: 60 }   // Expected Result
        ];
        worksheet['!cols'] = colWidths;
        
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');
        XLSX.writeFile(workbook, excelFile);
        files.push(excelFile);

        console.log(` Saved files: ${files.join(', ')}`);
        return files;
    }

    async addTestCasesToSuite(testCaseIds: number[], suiteId: number = CONFIG.defaultSuiteId): Promise<void> {
        console.log(` Adding ${testCaseIds.length} test cases to Suite ${suiteId}...`);

        // Create PowerShell script for suite addition
        const scriptContent = `
$headers = @{
    'Authorization' = "Basic $([Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":${CONFIG.personalAccessToken}")))"
    'Content-Type' = 'application/json'
}

$org = 'trintech-coe'
$project = '${CONFIG.project}'
$testPlanId = ${CONFIG.testPlanId}
$suiteId = ${suiteId}
$testCaseIds = @(${testCaseIds.join(', ')})

Write-Host " Adding test cases to Suite $suiteId..." -ForegroundColor Green
Write-Host "Test Cases: $($testCaseIds -join ', ')"
Write-Host ""

foreach ($testCaseId in $testCaseIds) {
    try {
        Write-Host " Adding test case $testCaseId..." -ForegroundColor Yellow
        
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
        Write-Host " Successfully added test case $testCaseId to suite" -ForegroundColor Green
        
    } catch {
        Write-Host " Failed to add test case $testCaseId : $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host " SUITE ADDITION COMPLETE!" -ForegroundColor Green
Write-Host " Check your suite: https://dev.azure.com/trintech-coe/${CONFIG.project}/_testPlans/execute?planId=${CONFIG.testPlanId}&suiteId=$suiteId" -ForegroundColor Cyan
`;

        fs.writeFileSync('./add-to-suite-temp.ps1', scriptContent);
        
        // Execute PowerShell script
        const { execSync } = require('child_process');
        try {
            execSync('powershell -ExecutionPolicy Bypass -File "./add-to-suite-temp.ps1"', { stdio: 'inherit' });
        } catch (error) {
            console.error(' Error adding to suite:', error);
        }
        
        // Clean up temp file
        fs.unlinkSync('./add-to-suite-temp.ps1');
    }

    generateExcelData(testCases: GeneratedTestCase[], storyId: number): any[][] {
        const data: any[][] = [];
        
        // Header row
        data.push([
            'Test Case ID',
            'Title', 
            'Description',
            'Priority',
            'Step #',
            'Action',
            'Expected Result'
        ]);
        
        // Add test case data
        testCases.forEach((tc, tcIndex) => {
            tc.steps.forEach((step, stepIndex) => {
                data.push([
                    stepIndex === 0 ? `TC${tcIndex + 1}` : '', // Only show TC ID on first step
                    stepIndex === 0 ? tc.title : '',           // Only show title on first step
                    stepIndex === 0 ? tc.description : '',     // Only show description on first step
                    stepIndex === 0 ? tc.priority : '',        // Only show priority on first step
                    stepIndex + 1,                              // Step number
                    step.action,                                // Action
                    step.expected                               // Expected result
                ]);
            });
            
            // Add empty row between test cases for readability
            if (tcIndex < testCases.length - 1) {
                data.push(['', '', '', '', '', '', '']);
            }
        });
        
        return data;
    }

    async runCompleteAutomation(storyId: number, suiteId?: number): Promise<void> {
        try {
            console.log(` Starting complete automation for User Story ${storyId}`);
            console.log(` Target Suite: ${suiteId || CONFIG.defaultSuiteId}`);
            console.log('=' .repeat(60));

            // Initialize connection
            await this.initialize();

            // Step 1: Fetch user story
            const story = await this.fetchUserStory(storyId);

            // Step 2: Generate test cases
            const testCases = this.generateComprehensiveTestCases(story);

            // Step 3: Save to files
            await this.saveToFiles(testCases, storyId);

            // Step 4: Create test cases in Azure DevOps
            console.log(' Creating test cases in Azure DevOps...');
            const testCaseIds: number[] = [];
            
            for (const testCase of testCases) {
                const testCaseId = await this.createTestCase(testCase, storyId);
                testCaseIds.push(testCaseId);
            }

            // Step 5: Add to test suite
            await this.addTestCasesToSuite(testCaseIds, suiteId);

            console.log('');
            console.log(' AUTOMATION COMPLETE! ');
            console.log(` Created ${testCases.length} test cases for Story ${storyId}`);
            console.log(` Test Case IDs: ${testCaseIds.join(', ')}`);
            console.log(` Added to Suite: ${suiteId || CONFIG.defaultSuiteId}`);
            console.log(` View Suite: https://dev.azure.com/trintech-coe/${CONFIG.project}/_testPlans/execute?planId=${CONFIG.testPlanId}&suiteId=${suiteId || CONFIG.defaultSuiteId}`);
            
        } catch (error) {
            console.error(' Automation failed:', error);
            throw error;
        }
    }
}

// Export for reuse
export { TestCaseAutomation, CONFIG, FIELD_MAPPINGS };

// CLI Usage
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('Usage: npx ts-node testcase-automation.ts <storyId> [suiteId]');
        console.log('Example: npx ts-node testcase-automation.ts 178371 186125');
        process.exit(1);
    }

    const storyId = parseInt(args[0]);
    const suiteId = args[1] ? parseInt(args[1]) : undefined;

    if (isNaN(storyId)) {
        console.error(' Invalid story ID provided');
        process.exit(1);
    }

    const automation = new TestCaseAutomation();
    automation.runCompleteAutomation(storyId, suiteId)
        .then(() => {
            console.log(' Automation completed successfully!');
        })
        .catch((error) => {
            console.error(' Automation failed:', error);
            process.exit(1);
        });
}
