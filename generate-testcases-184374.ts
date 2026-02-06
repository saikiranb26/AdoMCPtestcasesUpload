import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project
};

interface TestCase {
    title: string;
    description: string;
    priority: string;
    steps: Array<{ action: string; expected: string }>;
}

async function generateAccessControlTestCases() {
    try {
        console.log('🔗 Connecting to Azure DevOps...');
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        const witApi = await connection.getWorkItemTrackingApi();

        console.log('📖 Fetching User Story 184374...');
        const workItem = await witApi.getWorkItem(184374, undefined, undefined, undefined, CONFIG.project);
        
        if (!workItem || !workItem.fields) {
            throw new Error('Story not found');
        }

        const storyTitle = workItem.fields['System.Title'] || '';
        console.log(`✅ Found: ${storyTitle}`);

        console.log('🎯 Generating access control test cases...');
        
        const testCases: TestCase[] = [
            {
                title: 'Access Control - Unauthorized User URL Blocking',
                description: 'Test that users without proper permissions cannot access legacy page URLs directly',
                priority: 'High',
                steps: [
                    {
                        action: 'Login as a user account that has no permissions for legacy pages',
                        expected: 'User successfully logs in with limited access profile'
                    },
                    {
                        action: 'Navigate to main dashboard to confirm normal application access',
                        expected: 'Dashboard loads successfully showing only authorized sections'
                    },
                    {
                        action: 'Attempt to directly access a legacy page URL by typing in browser address bar (e.g., /legacy/reports)',
                        expected: 'Access is denied with appropriate error message (401 Unauthorized or Access Denied page)'
                    },
                    {
                        action: 'Try to access legacy page through bookmark or saved link',
                        expected: 'System blocks access and redirects to unauthorized access page or login'
                    },
                    {
                        action: 'Verify that error message provides clear guidance about insufficient permissions',
                        expected: 'Error message explains access is restricted and suggests contacting administrator or proper authorization process'
                    }
                ]
            },
            {
                title: 'Access Control - URL Manipulation and Bypass Attempts',
                description: 'Test that access controls cannot be bypassed through URL manipulation or direct navigation',
                priority: 'High',
                steps: [
                    {
                        action: 'As unauthorized user, try accessing legacy URLs with different parameters (e.g., ?admin=true, &override=1)',
                        expected: 'All parameter manipulation attempts are blocked and result in access denied'
                    },
                    {
                        action: 'Attempt to access legacy pages through iframe embedding or popup windows',
                        expected: 'Access controls are enforced regardless of how the URL is accessed'
                    },
                    {
                        action: 'Try using browser navigation (back/forward) to reach restricted legacy pages',
                        expected: 'Navigation attempts to restricted pages are blocked consistently'
                    },
                    {
                        action: 'Test accessing legacy pages through AJAX calls or API endpoints',
                        expected: 'API-level access controls block unauthorized requests to legacy functionality'
                    },
                    {
                        action: 'Verify that URL encoding or special characters cannot bypass access controls',
                        expected: 'URL encoding attempts are properly decoded and access is still denied'
                    }
                ]
            },
            {
                title: 'Access Control - Authorized User Functionality',
                description: 'Verify that users with proper permissions can access legacy pages without issues',
                priority: 'High',
                steps: [
                    {
                        action: 'Login as a user account that has been granted permissions for legacy pages',
                        expected: 'User successfully logs in with full access profile'
                    },
                    {
                        action: 'Navigate directly to legacy page URLs through address bar',
                        expected: 'Legacy pages load successfully without any access restrictions'
                    },
                    {
                        action: 'Verify all legacy page functionality works normally for authorized users',
                        expected: 'All features, forms, and data display correctly on legacy pages'
                    },
                    {
                        action: 'Test navigation between different legacy pages and modern application sections',
                        expected: 'Navigation flows smoothly without permission prompts or access blocks'
                    },
                    {
                        action: 'Confirm that authorized access does not interfere with other application features',
                        expected: 'Full application functionality remains available to properly authorized users'
                    }
                ]
            },
            {
                title: 'Access Control - Permission Change and Session Management',
                description: 'Test behavior when user permissions change during an active session',
                priority: 'Medium',
                steps: [
                    {
                        action: 'Login as authorized user and successfully access legacy pages',
                        expected: 'User can access legacy pages initially'
                    },
                    {
                        action: 'Have administrator remove legacy page permissions for the user account',
                        expected: 'Permissions are updated in the system'
                    },
                    {
                        action: 'Without logging out, attempt to access legacy pages again',
                        expected: 'Access is denied, showing that permission changes take effect immediately or after session refresh'
                    },
                    {
                        action: 'Test what happens when user tries to navigate back to previously loaded legacy page',
                        expected: 'Previously cached pages are either refreshed with access denied or show stale data with warning'
                    },
                    {
                        action: 'Verify that user can still access other authorized sections of the application',
                        expected: 'Non-legacy application features remain accessible after permission change'
                    }
                ]
            }
        ];

        console.log(`✅ Generated ${testCases.length} access control test cases`);

        // Save to files
        const timestamp = Date.now();
        const baseFilename = `access_control_testcases_184374_${timestamp}`;

        // Save as JSON
        const jsonFile = `./generated-testcases/${baseFilename}.json`;
        fs.writeFileSync(jsonFile, JSON.stringify(testCases, null, 2));
        
        // Save as Markdown
        const mdFile = `./generated-testcases/${baseFilename}.md`;
        let markdown = `# Access Control Test Cases for User Story 184374\n\n`;
        markdown += `**Story**: ${storyTitle}\n\n`;
        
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

        // Save as Excel
        const excelFile = `./generated-testcases/${baseFilename}.xlsx`;
        const excelData = generateExcelData(testCases, storyTitle);
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.aoa_to_sheet(excelData);
        
        // Set column widths for better formatting
        const colWidths = [
            { wch: 8 },   // Test Case ID
            { wch: 50 },  // Title
            { wch: 40 },  // Description
            { wch: 10 },  // Priority
            { wch: 6 },   // Step #
            { wch: 70 },  // Action
            { wch: 70 }   // Expected Result
        ];
        worksheet['!cols'] = colWidths;
        
        // Add some styling (freeze first row)
        worksheet['!freeze'] = { xSplit: 0, ySplit: 1 };
        
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Access Control Tests');
        XLSX.writeFile(workbook, excelFile);

        console.log('');
        console.log('🎉 ACCESS CONTROL TEST CASES GENERATED! 🎉');
        console.log(`✅ Generated ${testCases.length} comprehensive test cases`);
        console.log(`📁 Files saved:`);
        console.log(`   - ${jsonFile}`);
        console.log(`   - ${mdFile}`);
        console.log(`   - ${excelFile}`);
        console.log('');
        console.log('📋 Test Cases Summary:');
        testCases.forEach((tc, index) => {
            console.log(`   ${index + 1}. ${tc.title} (${tc.priority} Priority)`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    }
}

function generateExcelData(testCases: TestCase[], storyTitle: string): any[][] {
    const data: any[][] = [];
    
    // Title row
    data.push([`Access Control Test Cases - Story 184374: ${storyTitle}`]);
    data.push(['']); // Empty row
    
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
                stepIndex === 0 ? `AC-TC-${tcIndex + 1}` : '', // Access Control Test Case ID
                stepIndex === 0 ? tc.title : '',
                stepIndex === 0 ? tc.description : '',
                stepIndex === 0 ? tc.priority : '',
                stepIndex + 1,
                step.action,
                step.expected
            ]);
        });
        
        // Add separator row between test cases
        if (tcIndex < testCases.length - 1) {
            data.push(['', '', '', '', '', '', '']);
        }
    });
    
    return data;
}

generateAccessControlTestCases();
