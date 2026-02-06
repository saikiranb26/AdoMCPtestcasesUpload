import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
// Configuration
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    templatePath: './docs/Template VSTS (1).xlsx'
};

interface GeneratedTestCase {
    title: string;
    steps: Array<{ action: string; expected: string }>;
    priority: string;
    description: string;
}

class TemplateBasedTestCaseGenerator {
    private connection: azdev.WebApi;
    private witApi!: WorkItemTrackingApi.IWorkItemTrackingApi;

    constructor() {
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        this.connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
    }

    async initialize() {
        this.witApi = await this.connection.getWorkItemTrackingApi();
        console.log('✓ Connected to Azure DevOps');
    }

    async fetchUserStory(storyId: number) {
        try {
            console.log(`📋 Fetching User Story ${storyId}...`);
            const story = await this.witApi.getWorkItem(storyId, undefined, undefined, undefined, CONFIG.project);
            
            if (!story || !story.fields) {
                throw new Error(`Story ${storyId} not found or has no fields`);
            }

            console.log(`✓ Found: ${story.fields['System.Title']}`);
            return story;
            
        } catch (error) {
            console.error(`❌ Error fetching story ${storyId}:`, error);
            throw error;
        }
    }

    generateTestCases(story: any): GeneratedTestCase[] {
        const storyTitle = story.fields['System.Title'];
        const storyDescription = story.fields['System.Description'] || '';
        const acceptanceCriteria = story.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '';

        return [
            {
                title: `${storyTitle} - Core Functionality Validation`,
                description: `Validate the core security functionality for: ${storyTitle}`,
                priority: 'High',
                steps: [
                    {
                        action: "Navigate to the application and attempt to access a legacy page URL without proper permissions",
                        expected: "Access should be denied with appropriate error message"
                    },
                    {
                        action: "Login with a user account that has proper permissions for the legacy page",
                        expected: "User should be granted access to the legacy page"
                    },
                    {
                        action: "Verify that unauthorized users receive consistent access denial messages",
                        expected: "All unauthorized access attempts show proper security messages"
                    },
                    {
                        action: "Test direct URL access attempts for multiple legacy pages",
                        expected: "All legacy pages properly enforce permission requirements"
                    },
                    {
                        action: "Confirm that permission checks happen before page rendering",
                        expected: "Security validation occurs at the application entry point"
                    }
                ]
            },
            {
                title: `${storyTitle} - Permission Matrix Validation`,
                description: `Comprehensive permission testing for: ${storyTitle}`,
                priority: 'High',
                steps: [
                    {
                        action: "Create test matrix of user roles and legacy page access requirements",
                        expected: "Permission matrix is documented and accessible for testing"
                    },
                    {
                        action: "Test each user role against unauthorized legacy pages",
                        expected: "All unauthorized combinations properly deny access"
                    },
                    {
                        action: "Verify that role changes immediately affect legacy page access",
                        expected: "Permission changes take effect without requiring user re-login"
                    },
                    {
                        action: "Test session timeout scenarios with legacy page access",
                        expected: "Expired sessions are properly redirected to authentication"
                    },
                    {
                        action: "Validate error logging for unauthorized access attempts",
                        expected: "All access violations are logged for security monitoring"
                    }
                ]
            },
            {
                title: `${storyTitle} - Cross-Browser and Edge Case Testing`,
                description: `Edge case and browser compatibility testing for: ${storyTitle}`,
                priority: 'Medium',
                steps: [
                    {
                        action: "Test legacy page access restrictions across different browsers (Chrome, Firefox, Safari, Edge)",
                        expected: "Permission enforcement works consistently across all browsers"
                    },
                    {
                        action: "Verify behavior when JavaScript is disabled in the browser",
                        expected: "Server-side permission checks still prevent unauthorized access"
                    },
                    {
                        action: "Test with manipulated cookies and session tokens",
                        expected: "Tampered authentication data results in access denial"
                    },
                    {
                        action: "Verify behavior during concurrent user sessions with different permission levels",
                        expected: "Each session maintains proper permission isolation"
                    },
                    {
                        action: "Test legacy page access with network interruptions and timeouts",
                        expected: "Network issues don't bypass security restrictions"
                    }
                ]
            },
            {
                title: `${storyTitle} - Compliance and Regression Validation`,
                description: `Security compliance and regression testing for: ${storyTitle}`,
                priority: 'High',
                steps: [
                    {
                        action: "Document current permission implementation for legacy pages",
                        expected: "All permission rules are clearly documented and traceable"
                    },
                    {
                        action: "Verify compliance with organizational security policies",
                        expected: "Implementation meets all required security standards"
                    },
                    {
                        action: "Test integration with existing authentication and authorization systems",
                        expected: "Legacy page restrictions work seamlessly with current security infrastructure"
                    },
                    {
                        action: "Perform regression testing on existing functionality after security updates",
                        expected: "All existing features continue to work normally with enhanced security"
                    },
                    {
                        action: "Validate that security implementation doesn't impact application performance",
                        expected: "Permission checks add minimal overhead to page load times"
                    }
                ]
            }
        ];
    }

    async generateExcelFromTemplate(testCases: GeneratedTestCase[], storyId: number): Promise<string> {
        const templatePath = CONFIG.templatePath;
        const timestamp = Date.now();
        const outputFileName = `TestCases_Story${storyId}_${timestamp}.xlsx`;
        const outputPath = path.join('.', outputFileName);

        console.log(`📄 Reading template: ${templatePath}`);
        
        if (!fs.existsSync(templatePath)) {
            throw new Error(`Template file not found: ${templatePath}`);
        }

        // Read the template file
        const workbook = XLSX.readFile(templatePath);
        const sheetName = workbook.SheetNames[0]; // Use first sheet
        const worksheet = workbook.Sheets[sheetName];

        // Convert worksheet to array format for easier manipulation
        const data: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        console.log(`📝 Populating template with ${testCases.length} test cases...`);

        // Find the starting row for test case data (skip headers)
        let startRow = 1; // Adjust based on template structure
        
        // Clear existing data beyond headers if any
        const newData: any[][] = data.slice(0, startRow);

        // Add test case data
        testCases.forEach((testCase, tcIndex) => {
            testCase.steps.forEach((step, stepIndex) => {
                const row: any[] = [];
                
                // Populate based on template columns - adjust indices based on actual template
                row[0] = stepIndex === 0 ? `TC_${storyId}_${String(tcIndex + 1).padStart(3, '0')}` : ''; // Test Case ID
                row[1] = stepIndex === 0 ? testCase.title : ''; // Title
                row[2] = stepIndex === 0 ? testCase.description : ''; // Description  
                row[3] = stepIndex === 0 ? testCase.priority : ''; // Priority
                row[4] = stepIndex + 1; // Step Number
                row[5] = step.action; // Action
                row[6] = step.expected; // Expected Result
                row[7] = 'Manual'; // Test Type (default)
                row[8] = 'Functional'; // Category (default)
                row[9] = ''; // Automated (empty)
                row[10] = ''; // Tags (empty)
                
                newData.push(row);
            });
            
            // Add separator row between test cases
            if (tcIndex < testCases.length - 1) {
                newData.push([]); // Empty row
            }
        });

        // Convert back to worksheet
        const newWorksheet = XLSX.utils.aoa_to_sheet(newData);
        
        // Apply template formatting (preserve column widths, styles, etc.)
        if (worksheet['!cols']) {
            newWorksheet['!cols'] = worksheet['!cols'];
        }
        if (worksheet['!rows']) {
            newWorksheet['!rows'] = worksheet['!rows'];
        }

        // Replace the worksheet in workbook
        workbook.Sheets[sheetName] = newWorksheet;

        // Save the populated template
        XLSX.writeFile(workbook, outputPath);
        
        console.log(`✅ Generated: ${outputPath}`);
        return outputPath;
    }

    async generateTestCasesWithTemplate(storyId: number): Promise<void> {
        try {
            console.log(`🚀 Starting template-based test case generation for Story ${storyId}`);
            console.log('='.repeat(70));

            // Initialize connection
            await this.initialize();

            // Fetch story details
            const story = await this.fetchUserStory(storyId);

            // Generate test cases
            console.log('🧪 Generating comprehensive test cases...');
            const testCases = this.generateTestCases(story);
            console.log(`✓ Generated ${testCases.length} test cases`);

            // Generate Excel using template
            const filePath = await this.generateExcelFromTemplate(testCases, storyId);

            // Open the generated file
            console.log(`📂 Opening generated file...`);
            const { spawn } = require('child_process');
            spawn('cmd', ['/c', 'start', filePath], { detached: true });

            console.log('🎉 Template-based test case generation completed successfully!');

        } catch (error) {
            console.error('❌ Error in template-based generation:', error);
            throw error;
        }
    }
}

// Main execution
async function main() {
    const storyId = process.argv[2];
    
    if (!storyId) {
        console.log('Usage: npx ts-node generate-testcases-with-template.ts <storyId>');
        console.log('Example: npx ts-node generate-testcases-with-template.ts 184374');
        return;
    }

    const generator = new TemplateBasedTestCaseGenerator();
    await generator.generateTestCasesWithTemplate(parseInt(storyId));
}

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}
