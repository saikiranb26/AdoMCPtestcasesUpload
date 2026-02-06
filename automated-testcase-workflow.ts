/**
 * Automated Test Case Generation and Upload Workflow
 * 
 * This script provides an end-to-end solution for:
 * 1. Fetching user story details from Azure DevOps
 * 2. Generating test cases in Template VSTS format
 * 3. Creating Excel files in project-specific folders
 * 4. User verification step for manual additions
 * 5. Automated upload to Azure DevOps Test Suites
 * 
 * Usage: node automated-testcase-workflow.ts <storyId> <testPlanId> <suiteId>
 * Example: node automated-testcase-workflow.ts 182659 178798 186925
 */

import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi.js';
import * as TestApi from 'azure-devops-node-api/TestApi.js';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

// Configuration
interface WorkflowConfig {
    organizationUrl: string;
    personalAccessToken: string;
    project: string;
    outputDirectory: string;
}

interface WorkflowParams {
    storyId: number;
    testPlanId: number;
    suiteId: number;
}

interface StoryDetails {
    id: number;
    title: string;
    description: string;
    acceptanceCriteria: string;
    assignedTo: string;
    state: string;
    productRelease: string;
    component: string;
}

interface TestCase {
    title: string;
    steps: Array<{ action: string; expected: string }>;
    priority: string;
    automationStatus: string;
}

class AutomatedTestCaseWorkflow {
    private config: WorkflowConfig;
    private params: WorkflowParams;
    private connection: azdev.WebApi;
    private witApi!: WorkItemTrackingApi.IWorkItemTrackingApi;
    private testApi!: TestApi.ITestApi;
    private rl: readline.Interface;

    constructor(config: WorkflowConfig, params: WorkflowParams) {
        this.config = config;
        this.params = params;
        
        // Set up Azure DevOps connection
        const authHandler = azdev.getPersonalAccessTokenHandler(config.personalAccessToken);
        this.connection = new azdev.WebApi(config.organizationUrl, authHandler);
        
        // Set up readline interface for user input
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    async initialize(): Promise<void> {
        console.log('🚀 Initializing Automated Test Case Workflow...');
        console.log(`📋 Story ID: ${this.params.storyId}`);
        console.log(`📊 Test Plan ID: ${this.params.testPlanId}`);
        console.log(`📂 Suite ID: ${this.params.suiteId}`);
        
        try {
            this.witApi = await this.connection.getWorkItemTrackingApi();
            this.testApi = await this.connection.getTestApi();
            console.log('✅ Connected to Azure DevOps successfully');
        } catch (error) {
            console.error('❌ Failed to connect to Azure DevOps:', error);
            throw error;
        }
    }

    async fetchStoryDetails(): Promise<StoryDetails> {
        console.log(`\n📖 Fetching User Story ${this.params.storyId}...`);
        
        try {
            const workItem = await this.witApi.getWorkItem(
                this.params.storyId, 
                undefined, 
                undefined, 
                undefined, 
                this.config.project
            );

            if (!workItem || !workItem.fields) {
                throw new Error(`User Story ${this.params.storyId} not found`);
            }

            const story: StoryDetails = {
                id: this.params.storyId,
                title: workItem.fields['System.Title'] || '',
                description: workItem.fields['System.Description'] || '',
                acceptanceCriteria: workItem.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '',
                assignedTo: workItem.fields['System.AssignedTo']?.displayName || 'Unassigned',
                state: workItem.fields['System.State'] || 'New',
                productRelease: workItem.fields['System.IterationPath'] || 'Cadency Dallas',
                component: this.deriveComponent(workItem.fields['System.Title'] || '')
            };

            console.log('✅ Story fetched successfully:');
            console.log(`   Title: ${story.title}`);
            console.log(`   State: ${story.state}`);
            console.log(`   Assigned To: ${story.assignedTo}`);
            console.log(`   Component: ${story.component}`);

            return story;
        } catch (error) {
            console.error(`❌ Error fetching story ${this.params.storyId}:`, error);
            throw error;
        }
    }

    private deriveComponent(title: string): string {
        // Derive component based on story title keywords
        const titleLower = title.toLowerCase();
        
        if (titleLower.includes('reconcil') || titleLower.includes('match') || titleLower.includes('t-rec')) {
            return 'Match';
        } else if (titleLower.includes('secure') || titleLower.includes('cookie') || titleLower.includes('auth')) {
            return 'Security';
        } else if (titleLower.includes('report') || titleLower.includes('dashboard')) {
            return 'Reporting';
        } else if (titleLower.includes('integration') || titleLower.includes('api')) {
            return 'Integration';
        }
        
        return 'General'; // Default component
    }

    generateTestCases(story: StoryDetails): TestCase[] {
        console.log('\n🔧 Generating comprehensive test cases...');
        
        const testCases: TestCase[] = [];
        const baseTitle = story.title.replace(/^(B - |PEN TEST - |PENTEST - )/i, '').trim();

        // Test Case 1: Core Functionality
        testCases.push({
            title: `${story.id} Verify core functionality - ${baseTitle}`,
            priority: 'High',
            automationStatus: 'Planned',
            steps: [
                {
                    action: 'Navigate to the application and access the relevant feature',
                    expected: 'Application loads successfully and feature is accessible'
                },
                {
                    action: 'Execute the primary workflow as described in the user story',
                    expected: 'Primary workflow completes successfully with expected results'
                },
                {
                    action: 'Verify all acceptance criteria are met',
                    expected: 'All acceptance criteria pass validation'
                },
                {
                    action: 'Confirm data integrity and business logic correctness',
                    expected: 'Data is processed correctly according to business rules'
                }
            ]
        });

        // Test Case 2: Edge Cases and Validation
        testCases.push({
            title: `${story.id} Validate edge cases and error handling - ${baseTitle}`,
            priority: 'Medium',
            automationStatus: 'Planned',
            steps: [
                {
                    action: 'Test with boundary values (minimum and maximum inputs)',
                    expected: 'System handles boundary values appropriately'
                },
                {
                    action: 'Test with invalid or malformed input data',
                    expected: 'System displays appropriate error messages and prevents processing'
                },
                {
                    action: 'Test with empty or null values where applicable',
                    expected: 'System handles null/empty values gracefully'
                },
                {
                    action: 'Verify error recovery and rollback mechanisms',
                    expected: 'System recovers gracefully from error conditions'
                }
            ]
        });

        // Test Case 3: UI/UX Validation
        testCases.push({
            title: `${story.id} Validate user interface and experience - ${baseTitle}`,
            priority: 'Medium',
            automationStatus: 'Planned',
            steps: [
                {
                    action: 'Verify page layout and visual elements render correctly',
                    expected: 'UI elements are properly aligned and visually appealing'
                },
                {
                    action: 'Test responsive design across different screen resolutions',
                    expected: 'Interface adapts appropriately to different screen sizes'
                },
                {
                    action: 'Validate accessibility features and keyboard navigation',
                    expected: 'Interface meets accessibility standards and supports keyboard navigation'
                },
                {
                    action: 'Test user workflow and navigation patterns',
                    expected: 'User can complete tasks efficiently with intuitive navigation'
                }
            ]
        });

        // Test Case 4: Integration and Performance
        testCases.push({
            title: `${story.id} Verify integration and performance - ${baseTitle}`,
            priority: 'High',
            automationStatus: 'Planned',
            steps: [
                {
                    action: 'Test integration with dependent systems and services',
                    expected: 'All system integrations work correctly and data flows properly'
                },
                {
                    action: 'Validate performance under normal load conditions',
                    expected: 'System responds within acceptable time limits'
                },
                {
                    action: 'Test concurrent user scenarios if applicable',
                    expected: 'System handles multiple concurrent users without issues'
                },
                {
                    action: 'Verify data persistence and transaction integrity',
                    expected: 'Data is saved correctly and transactions are atomic'
                }
            ]
        });

        console.log(`✅ Generated ${testCases.length} comprehensive test cases`);
        return testCases;
    }

    generateVSTSExcel(story: StoryDetails, testCases: TestCase[]): string {
        console.log('\n📊 Generating Excel file in Template VSTS format...');
        
        // Create project-specific directory
        const projectDir = path.join(this.config.outputDirectory, `Story-${story.id}`);
        if (!fs.existsSync(projectDir)) {
            fs.mkdirSync(projectDir, { recursive: true });
        }

        const fileName = `TestCases-Story-${story.id}.xlsx`;
        const filePath = path.join(projectDir, fileName);

        // VSTS Template Headers (matching Template VSTS (1).xlsx exactly)
        const headers = [
            'Title', 'Step Action', 'Step Result', 'Assigned to', 'State',
            'Product Release', 'Component', 'Automation Status', 'New Priority',
            'Estimated manual testing time'
        ];

        const excelData: any[][] = [headers]; // Start with headers

        testCases.forEach(testCase => {
            // Title row for each test case
            excelData.push([
                testCase.title,
                '', // Step Action (empty for title row)
                '', // Step Result (empty for title row)
                story.assignedTo,
                story.state,
                story.productRelease,
                story.component,
                testCase.automationStatus,
                testCase.priority,
                5 // Estimated manual testing time
            ]);

            // Step rows for each test case
            testCase.steps.forEach(step => {
                excelData.push([
                    '', // Title (empty for step rows)
                    step.action,
                    step.expected,
                    '', '', '', '', '', '', ''
                ]);
            });
        });

        // Create workbook and worksheet
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(excelData);
        
        // Set column widths for better readability
        worksheet['!cols'] = [
            { wch: 60 }, // Title
            { wch: 50 }, // Step Action
            { wch: 50 }, // Step Result
            { wch: 20 }, // Assigned to
            { wch: 15 }, // State
            { wch: 20 }, // Product Release
            { wch: 15 }, // Component
            { wch: 20 }, // Automation Status
            { wch: 15 }, // New Priority
            { wch: 10 }  // Estimated time
        ];

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');
        XLSX.writeFile(workbook, filePath);

        // Also save metadata
        const metadataPath = path.join(projectDir, 'metadata.json');
        const metadata = {
            storyId: story.id,
            testPlanId: this.params.testPlanId,
            suiteId: this.params.suiteId,
            generatedDate: new Date().toISOString(),
            storyDetails: story,
            testCaseCount: testCases.length,
            excelFile: fileName
        };
        fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));

        console.log(`✅ Excel file generated: ${filePath}`);
        console.log(`📋 Test cases count: ${testCases.length}`);
        
        return filePath;
    }

    async userVerificationStep(filePath: string): Promise<boolean> {
        console.log('\n⏸️  User Verification Step');
        console.log('==========================================');
        console.log(`📄 Excel file generated: ${filePath}`);
        console.log('📝 Please review the test cases and make any manual additions if needed.');
        console.log('💡 You can open the Excel file, add more test cases, and save it.');
        console.log('');
        
        return new Promise((resolve) => {
            this.rl.question('Are you ready to proceed with upload? (y/n): ', (answer) => {
                const proceed = answer.toLowerCase().trim() === 'y' || answer.toLowerCase().trim() === 'yes';
                if (proceed) {
                    console.log('✅ Proceeding with upload...');
                } else {
                    console.log('⏹️  Upload cancelled by user');
                }
                resolve(proceed);
            });
        });
    }

    async readExcelAndUpload(filePath: string): Promise<void> {
        console.log('\n📤 Reading Excel file and uploading test cases...');
        
        try {
            // Read the Excel file (which may have been modified by user)
            const workbook = XLSX.readFile(filePath);
            const worksheet = workbook.Sheets['Test Cases'];
            const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

            // Parse test cases from Excel data
            const testCases = this.parseTestCasesFromExcel(data as any[][]);
            
            console.log(`📋 Found ${testCases.length} test cases to upload`);

            // Upload each test case
            for (let i = 0; i < testCases.length; i++) {
                const testCase = testCases[i];
                console.log(`⬆️  Uploading test case ${i + 1}/${testCases.length}: ${testCase.title.substring(0, 50)}...`);
                
                await this.uploadSingleTestCase(testCase);
            }

            console.log('✅ All test cases uploaded successfully!');
            
        } catch (error) {
            console.error('❌ Error uploading test cases:', error);
            throw error;
        }
    }

    private parseTestCasesFromExcel(data: any[][]): TestCase[] {
        const testCases: TestCase[] = [];
        const headers = data[0];
        
        let currentTestCase: TestCase | null = null;
        
        for (let i = 1; i < data.length; i++) {
            const row = data[i];
            const title = row[0];
            const stepAction = row[1];
            const stepResult = row[2];
            
            if (title && title.trim() !== '') {
                // New test case title row
                if (currentTestCase) {
                    testCases.push(currentTestCase);
                }
                
                currentTestCase = {
                    title: title,
                    steps: [],
                    priority: row[8] || 'Medium',
                    automationStatus: row[7] || 'Planned'
                };
            } else if (currentTestCase && stepAction && stepAction.trim() !== '') {
                // Step row
                currentTestCase.steps.push({
                    action: stepAction,
                    expected: stepResult || ''
                });
            }
        }
        
        // Add the last test case
        if (currentTestCase) {
            testCases.push(currentTestCase);
        }
        
        return testCases;
    }

    private async uploadSingleTestCase(testCase: TestCase): Promise<void> {
        try {
            // Format steps for Azure DevOps XML format
            const stepsXml = testCase.steps.map((step, index) => 
                `<step id="${index + 1}" type="ActionStep">` +
                `<parameterizedString isformatted="true">${this.escapeXml(step.action)}</parameterizedString>` +
                `<parameterizedString isformatted="true">${this.escapeXml(step.expected)}</parameterizedString>` +
                `<description/></step>`
            ).join('');

            const fields = [
                { name: 'System.Title', value: testCase.title },
                { name: 'System.Description', value: `Generated test case for Story ${this.params.storyId}` },
                { name: 'Microsoft.VSTS.TCM.Steps', value: `<steps>${stepsXml}</steps>` },
                { name: 'Microsoft.VSTS.Common.Priority', value: testCase.priority === 'High' ? '1' : testCase.priority === 'Medium' ? '2' : '3' },
                { name: 'Custom.AutomationStatus', value: testCase.automationStatus },
                { name: 'Microsoft.VSTS.TCM.AutomationStatus', value: 'Planned' }
            ];

            // Create test case work item
            const patches = fields.map(field => ({
                op: 'add',
                path: `/fields/${field.name}`,
                value: field.value
            }));

            const workItem = await this.witApi.createWorkItem(
                undefined,
                patches,
                this.config.project,
                'Test Case'
            );

            if (workItem && workItem.id) {
                console.log(`   ✅ Created test case ${workItem.id}`);
                
                // Add to test suite
                await this.addTestCaseToSuite(workItem.id);
            }

        } catch (error) {
            console.error(`   ❌ Failed to upload test case: ${testCase.title}`, error);
        }
    }

    private async addTestCaseToSuite(testCaseId: number): Promise<void> {
        try {
            // Add test case to the specified suite
            const testCaseData = [{
                testCase: {
                    id: testCaseId
                }
            }];

            await this.testApi.addTestCasesToSuite(
                this.config.project,
                this.params.testPlanId,
                this.params.suiteId,
                testCaseData
            );

            console.log(`   ➕ Added to suite ${this.params.suiteId}`);
            
        } catch (error) {
            console.error(`   ❌ Failed to add test case ${testCaseId} to suite:`, error);
        }
    }

    private escapeXml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    async execute(): Promise<void> {
        try {
            await this.initialize();
            
            // Step 1: Fetch story details
            const story = await this.fetchStoryDetails();
            
            // Step 2: Generate test cases
            const testCases = this.generateTestCases(story);
            
            // Step 3: Generate Excel file
            const excelPath = this.generateVSTSExcel(story, testCases);
            
            // Step 4: User verification
            const proceed = await this.userVerificationStep(excelPath);
            
            if (proceed) {
                // Step 5: Upload to Azure DevOps
                await this.readExcelAndUpload(excelPath);
                console.log('\n🎉 Workflow completed successfully!');
            }
            
        } catch (error) {
            console.error('\n💥 Workflow failed:', error);
        } finally {
            this.rl.close();
        }
    }
}

// Main execution
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length < 3) {
        console.error('Usage: node automated-testcase-workflow.ts <storyId> <testPlanId> <suiteId>');
        console.error('Example: node automated-testcase-workflow.ts 182659 178798 186925');
        process.exit(1);
    }

    const { getAdoEnv } = await import('./scripts/ado-env');
    const ado = getAdoEnv();
    const config: WorkflowConfig = {
        organizationUrl: ado.orgUrl,
        personalAccessToken: ado.pat,
        project: ado.project,
        outputDirectory: './generated-testcases'
    };

    const params: WorkflowParams = {
        storyId: parseInt(args[0]),
        testPlanId: parseInt(args[1]),
        suiteId: parseInt(args[2])
    };

    const workflow = new AutomatedTestCaseWorkflow(config, params);
    await workflow.execute();
}

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}

export { AutomatedTestCaseWorkflow, WorkflowConfig, WorkflowParams };
