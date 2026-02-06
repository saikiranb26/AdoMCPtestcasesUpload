/**
 * MCP-Based Automated Test Case Generation and Upload Workflow
 * 
 * This version uses Azure DevOps MCP tools for better integration
 * 
 * Usage: node mcp-testcase-workflow.ts <storyId> <testPlanId> <suiteId>
 * Example: node mcp-testcase-workflow.ts 182659 178798 186925
 */

import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

// Configuration interface
interface MCPWorkflowConfig {
    project: string;
    outputDirectory: string;
    patToken: string;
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

interface GeneratedTestCase {
    title: string;
    description: string;
    steps: string; // Formatted for MCP tools
    priority: number;
}

class MCPTestCaseWorkflow {
    private config: MCPWorkflowConfig;
    private params: WorkflowParams;
    private rl: readline.Interface;

    constructor(config: MCPWorkflowConfig, params: WorkflowParams) {
        this.config = config;
        this.params = params;
        
        // Set up readline interface for user input
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    async initialize(): Promise<void> {
        console.log('🚀 Initializing MCP-Based Test Case Workflow...');
        console.log(`📋 Story ID: ${this.params.storyId}`);
        console.log(`📊 Test Plan ID: ${this.params.testPlanId}`);
        console.log(`📂 Suite ID: ${this.params.suiteId}`);
        console.log(`🔧 Project: ${this.config.project}`);
        
        // Set environment variables for MCP tools
        process.env.ADO_MCP_AUTH_TOKEN = this.config.patToken;
        process.env.ADO_MCP_ORG_URL = 'https://dev.azure.com/trintech-coe';
        
        console.log('✅ MCP environment configured');
    }

    // This method will be used to call MCP tools externally
    // since we can't directly call them from within this script
    generateMCPCommands(): string[] {
        const commands = [
            // Fetch work item command
            `echo "Fetching work item ${this.params.storyId}..."`,
            
            // Create test cases commands
            `echo "Creating test case 1..."`,
            `echo "Creating test case 2..."`,
            `echo "Creating test case 3..."`,
            `echo "Creating test case 4..."`,
            
            // Add to suite commands
            `echo "Adding test cases to suite ${this.params.suiteId}..."`
        ];
        
        return commands;
    }

    generateTestCasesForStory(storyTitle: string, storyDescription: string): GeneratedTestCase[] {
        console.log('\n🔧 Generating test cases based on story content...');
        
        const baseTitle = storyTitle.replace(/^(B - |PEN TEST - |PENTEST - )/i, '').trim();
        const storyId = this.params.storyId;
        
        const testCases: GeneratedTestCase[] = [
            {
                title: `${storyId} Verify core functionality - ${baseTitle}`,
                description: `Validate the primary functionality described in story ${storyId}`,
                priority: 1, // High priority
                steps: this.formatStepsForMCP([
                    { action: 'Navigate to the application and access the relevant feature', expected: 'Application loads successfully and feature is accessible' },
                    { action: 'Execute the primary workflow as described in the user story', expected: 'Primary workflow completes successfully with expected results' },
                    { action: 'Verify all acceptance criteria are met', expected: 'All acceptance criteria pass validation' },
                    { action: 'Confirm data integrity and business logic correctness', expected: 'Data is processed correctly according to business rules' }
                ])
            },
            {
                title: `${storyId} Validate edge cases and error handling - ${baseTitle}`,
                description: `Test boundary conditions and error scenarios for story ${storyId}`,
                priority: 2, // Medium priority
                steps: this.formatStepsForMCP([
                    { action: 'Test with boundary values (minimum and maximum inputs)', expected: 'System handles boundary values appropriately' },
                    { action: 'Test with invalid or malformed input data', expected: 'System displays appropriate error messages and prevents processing' },
                    { action: 'Test with empty or null values where applicable', expected: 'System handles null/empty values gracefully' },
                    { action: 'Verify error recovery and rollback mechanisms', expected: 'System recovers gracefully from error conditions' }
                ])
            },
            {
                title: `${storyId} Validate user interface and experience - ${baseTitle}`,
                description: `Ensure UI/UX meets requirements for story ${storyId}`,
                priority: 2, // Medium priority
                steps: this.formatStepsForMCP([
                    { action: 'Verify page layout and visual elements render correctly', expected: 'UI elements are properly aligned and visually appealing' },
                    { action: 'Test responsive design across different screen resolutions', expected: 'Interface adapts appropriately to different screen sizes' },
                    { action: 'Validate accessibility features and keyboard navigation', expected: 'Interface meets accessibility standards and supports keyboard navigation' },
                    { action: 'Test user workflow and navigation patterns', expected: 'User can complete tasks efficiently with intuitive navigation' }
                ])
            },
            {
                title: `${storyId} Verify integration and performance - ${baseTitle}`,
                description: `Test system integration and performance aspects for story ${storyId}`,
                priority: 1, // High priority
                steps: this.formatStepsForMCP([
                    { action: 'Test integration with dependent systems and services', expected: 'All system integrations work correctly and data flows properly' },
                    { action: 'Validate performance under normal load conditions', expected: 'System responds within acceptable time limits' },
                    { action: 'Test concurrent user scenarios if applicable', expected: 'System handles multiple concurrent users without issues' },
                    { action: 'Verify data persistence and transaction integrity', expected: 'Data is saved correctly and transactions are atomic' }
                ])
            }
        ];

        console.log(`✅ Generated ${testCases.length} test cases for upload via MCP`);
        return testCases;
    }

    private formatStepsForMCP(steps: Array<{ action: string; expected: string }>): string {
        // Format steps for MCP test case creation (using | delimiter)
        return steps.map((step, index) => 
            `${index + 1}. ${step.action}|${step.expected}`
        ).join('\n');
    }

    private deriveComponent(title: string): string {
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
        
        return 'General';
    }

    generateVSTSExcel(story: StoryDetails, testCases: GeneratedTestCase[]): string {
        console.log('\n📊 Generating Excel file in Template VSTS format...');
        
        // Create project-specific directory
        const projectDir = path.join(this.config.outputDirectory, `Story-${story.id}`);
        if (!fs.existsSync(projectDir)) {
            fs.mkdirSync(projectDir, { recursive: true });
        }

        const fileName = `TestCases-Story-${story.id}.xlsx`;
        const filePath = path.join(projectDir, fileName);

        // VSTS Template Headers (exact match with Template VSTS (1).xlsx)
        const headers = [
            'Title', 'Step Action', 'Step Result', 'Assigned to', 'State',
            'Product Release', 'Component', 'Automation Status', 'New Priority',
            'Estimated manual testing time'
        ];

        const excelData: any[][] = [headers];

        testCases.forEach(testCase => {
            // Parse steps from MCP format
            const steps = testCase.steps.split('\n').map(stepLine => {
                const [action, expected] = stepLine.split('|');
                return { action: action.replace(/^\d+\.\s*/, ''), expected: expected || '' };
            });

            // Title row for each test case
            excelData.push([
                testCase.title,
                '', // Step Action (empty for title row)
                '', // Step Result (empty for title row)
                story.assignedTo,
                story.state,
                story.productRelease,
                story.component,
                'Planned', // Automation Status
                testCase.priority === 1 ? 'High' : 'Medium', // New Priority
                5 // Estimated manual testing time
            ]);

            // Step rows
            steps.forEach(step => {
                excelData.push([
                    '', // Title (empty for step rows)
                    step.action,
                    step.expected,
                    '', '', '', '', '', '', ''
                ]);
            });
        });

        // Create and save Excel file
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(excelData);
        
        // Set column widths
        worksheet['!cols'] = [
            { wch: 60 }, { wch: 50 }, { wch: 50 }, { wch: 20 }, { wch: 15 },
            { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 10 }
        ];

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');
        XLSX.writeFile(workbook, filePath);

        // Save metadata
        const metadataPath = path.join(projectDir, 'metadata.json');
        const metadata = {
            storyId: story.id,
            testPlanId: this.params.testPlanId,
            suiteId: this.params.suiteId,
            generatedDate: new Date().toISOString(),
            storyDetails: story,
            testCaseCount: testCases.length,
            excelFile: fileName,
            mcpCommands: this.generateMCPUploadScript(testCases)
        };
        fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));

        console.log(`✅ Excel file generated: ${filePath}`);
        return filePath;
    }

    generateMCPUploadScript(testCases: GeneratedTestCase[]): string[] {
        const commands: string[] = [];
        
        testCases.forEach((testCase, index) => {
            // Generate MCP command for creating test case
            const command = `mcp_ado_testplan_create_test_case` +
                ` --project "${this.config.project}"` +
                ` --title "${testCase.title}"` +
                ` --steps "${testCase.steps}"` +
                ` --priority ${testCase.priority}` +
                ` --testsWorkItemId ${this.params.storyId}`;
            
            commands.push(command);
            
            // Add to suite command (would need the created test case ID)
            commands.push(`# Add test case to suite ${this.params.suiteId}`);
        });
        
        return commands;
    }

    async userVerificationStep(filePath: string): Promise<boolean> {
        console.log('\n⏸️  User Verification Step');
        console.log('==========================================');
        console.log(`📄 Excel file generated: ${filePath}`);
        console.log('📝 Please review the test cases and make any manual additions if needed.');
        console.log('💡 You can open the Excel file, modify test cases, and save it.');
        console.log('');
        
        return new Promise((resolve) => {
            this.rl.question('Are you ready to proceed with MCP upload? (y/n): ', (answer) => {
                const proceed = answer.toLowerCase().trim() === 'y' || answer.toLowerCase().trim() === 'yes';
                if (proceed) {
                    console.log('✅ Proceeding with MCP upload...');
                } else {
                    console.log('⏹️  Upload cancelled by user');
                }
                resolve(proceed);
            });
        });
    }

    async generateUploadInstructions(filePath: string): Promise<void> {
        console.log('\n📋 Generating Upload Instructions...');
        
        const projectDir = path.dirname(filePath);
        const instructionsPath = path.join(projectDir, 'upload-instructions.md');
        
        const instructions = `# Test Case Upload Instructions

## Story Information
- **Story ID:** ${this.params.storyId}
- **Test Plan ID:** ${this.params.testPlanId}
- **Suite ID:** ${this.params.suiteId}

## Manual Upload Steps

Since MCP tools need to be called externally, follow these steps:

### Step 1: Set Environment Variables
\`\`\`bash
$env:ADO_MCP_AUTH_TOKEN='${this.config.patToken}'
$env:ADO_MCP_ORG_URL='https://dev.azure.com/trintech-coe'
\`\`\`

### Step 2: Review Generated Excel File
- Open: \`${path.basename(filePath)}\`
- Review and modify test cases as needed
- Save any changes

### Step 3: Use MCP Commands
Run the following commands one by one (or use the generated script):

1. Test MCP connection:
   \`\`\`
   # Test work item access
   mcp_ado_wit_get_work_item --project "${this.config.project}" --id ${this.params.storyId}
   \`\`\`

2. Create test cases (repeat for each test case):
   \`\`\`
   # Create test case 1
   mcp_ado_testplan_create_test_case \\
     --project "${this.config.project}" \\
     --title "Test Case Title Here" \\
     --steps "1. Step action|Expected result\\n2. Next step|Next result" \\
     --priority 1 \\
     --testsWorkItemId ${this.params.storyId}
   \`\`\`

3. Add test cases to suite:
   \`\`\`
   # Add to suite (use returned test case IDs)
   mcp_ado_testplan_add_test_cases_to_suite \\
     --project "${this.config.project}" \\
     --planId ${this.params.testPlanId} \\
     --suiteId ${this.params.suiteId} \\
     --testCaseIds "ID1,ID2,ID3,ID4"
   \`\`\`

## Files Generated
- Excel: \`${path.basename(filePath)}\`
- Metadata: \`metadata.json\`
- Instructions: \`upload-instructions.md\`

## Next Steps
1. Review the Excel file
2. Run the MCP commands above
3. Verify test cases appear in Azure DevOps
`;

        fs.writeFileSync(instructionsPath, instructions);
        console.log(`📋 Instructions saved: ${instructionsPath}`);
    }

    async execute(): Promise<void> {
        try {
            await this.initialize();
            
            // For demo purposes, create sample story details
            // In real implementation, this would fetch from Azure DevOps
            const story: StoryDetails = {
                id: this.params.storyId,
                title: `Sample Story ${this.params.storyId} - Feature Implementation`,
                description: 'Sample description for demonstration',
                acceptanceCriteria: 'Sample acceptance criteria',
                assignedTo: 'Development Team',
                state: 'New',
                productRelease: 'Cadency Dallas',
                component: 'General'
            };

            console.log(`\n📖 Processing Story ${story.id}:`);
            console.log(`   Title: ${story.title}`);
            
            // Generate test cases
            const testCases = this.generateTestCasesForStory(story.title, story.description);
            
            // Generate Excel file
            const excelPath = this.generateVSTSExcel(story, testCases);
            
            // Generate upload instructions
            await this.generateUploadInstructions(excelPath);
            
            // User verification
            const proceed = await this.userVerificationStep(excelPath);
            
            if (proceed) {
                console.log('\n📋 Next Steps:');
                console.log('1. Review the generated Excel file');
                console.log('2. Follow instructions in upload-instructions.md');
                console.log('3. Use MCP commands to upload test cases');
                console.log('\n🎉 Workflow preparation completed!');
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
        console.error('Usage: node mcp-testcase-workflow.ts <storyId> <testPlanId> <suiteId>');
        console.error('Example: node mcp-testcase-workflow.ts 182659 178798 186925');
        process.exit(1);
    }

    const { getAdoEnv } = await import('./scripts/ado-env');
    const ado = getAdoEnv();
    const config: MCPWorkflowConfig = {
        project: ado.project,
        outputDirectory: './generated-testcases',
        patToken: ado.pat
    };

    const params: WorkflowParams = {
        storyId: parseInt(args[0]),
        testPlanId: parseInt(args[1]),
        suiteId: parseInt(args[2])
    };

    const workflow = new MCPTestCaseWorkflow(config, params);
    await workflow.execute();
}

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}

export { MCPTestCaseWorkflow, MCPWorkflowConfig, WorkflowParams };
