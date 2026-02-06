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
    category: string;
}

async function generateBugTestCases() {
    try {
        console.log('🔗 Connecting to Azure DevOps...');
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        const witApi = await connection.getWorkItemTrackingApi();

        console.log('📖 Fetching Bug 189675...');
        const workItem = await witApi.getWorkItem(189675, undefined, undefined, undefined, CONFIG.project);
        
        if (!workItem || !workItem.fields) {
            throw new Error('Bug 189675 not found');
        }

        const bugTitle = workItem.fields['System.Title'] || '';
        const bugDescription = workItem.fields['System.Description'] || '';
        const bugState = workItem.fields['System.State'] || '';
        const priority = workItem.fields['Microsoft.VSTS.Common.Priority'] || '2';
        const severity = workItem.fields['Microsoft.VSTS.Common.Severity'] || '';
        const reproSteps = workItem.fields['Microsoft.VSTS.TCM.ReproSteps'] || '';
        
        console.log(`✅ Found Bug: ${bugTitle}`);
        console.log(`State: ${bugState}, Priority: ${priority}, Severity: ${severity}`);

        console.log('🧪 Generating comprehensive test cases for bug verification and regression...');
        
        const testCases: TestCase[] = [];

        // Test case 1: Bug Reproduction
        testCases.push({
            title: `Bug Reproduction Test - ${bugTitle}`,
            description: `Verify that the reported bug can be reproduced following the original steps`,
            priority: severity === '1 - Critical' ? 'Critical' : severity === '2 - High' ? 'High' : 'Medium',
            category: 'Bug Reproduction',
            steps: [
                {
                    action: 'Set up test environment to match the conditions reported in the bug',
                    expected: 'Test environment is prepared with all necessary preconditions'
                },
                {
                    action: 'Follow the exact reproduction steps as described in the bug report',
                    expected: 'Bug symptoms are observed and match the reported behavior'
                },
                {
                    action: 'Document all observed symptoms and compare with expected behavior',
                    expected: 'Discrepancies between actual and expected behavior are clearly identified'
                },
                {
                    action: 'Capture screenshots/videos of the bug manifestation',
                    expected: 'Visual evidence of the bug is collected for analysis'
                },
                {
                    action: 'Verify that the bug is consistently reproducible across multiple attempts',
                    expected: 'Bug occurs consistently with same steps, confirming reproducibility'
                }
            ]
        });

        // Test case 2: Root Cause Analysis
        testCases.push({
            title: `Root Cause Analysis - ${bugTitle}`,
            description: 'Investigate and identify the underlying cause of the reported bug',
            priority: 'High',
            category: 'Analysis',
            steps: [
                {
                    action: 'Review application logs during bug reproduction',
                    expected: 'Relevant error messages or warnings are captured in logs'
                },
                {
                    action: 'Analyze database state before and after bug reproduction',
                    expected: 'Database inconsistencies or corruption related to the bug are identified'
                },
                {
                    action: 'Check system resources (memory, CPU, disk) during bug occurrence',
                    expected: 'Resource constraints contributing to the bug are identified or ruled out'
                },
                {
                    action: 'Examine code paths related to the bug functionality',
                    expected: 'Potential code defects or logic errors are identified'
                },
                {
                    action: 'Test with different data sets and user scenarios',
                    expected: 'Scope and conditions under which the bug occurs are clearly defined'
                }
            ]
        });

        // Test case 3: Fix Verification
        testCases.push({
            title: `Fix Verification - ${bugTitle}`,
            description: 'Verify that the implemented fix resolves the reported bug without introducing new issues',
            priority: 'Critical',
            category: 'Fix Verification',
            steps: [
                {
                    action: 'Apply the fix to a test environment identical to production',
                    expected: 'Fix is successfully deployed without deployment errors'
                },
                {
                    action: 'Repeat the original reproduction steps that caused the bug',
                    expected: 'Bug no longer occurs and system behaves as expected'
                },
                {
                    action: 'Test edge cases and boundary conditions related to the bug area',
                    expected: 'Fix works correctly under various conditions and edge cases'
                },
                {
                    action: 'Perform thorough regression testing of related functionality',
                    expected: 'No new bugs are introduced and existing functionality remains intact'
                },
                {
                    action: 'Verify that the fix handles error conditions gracefully',
                    expected: 'System provides appropriate error handling and user feedback'
                }
            ]
        });

        // Test case 4: Performance Impact
        testCases.push({
            title: `Performance Impact Assessment - ${bugTitle}`,
            description: 'Verify that the bug fix does not negatively impact system performance',
            priority: 'Medium',
            category: 'Performance',
            steps: [
                {
                    action: 'Measure baseline performance metrics before applying the fix',
                    expected: 'Baseline performance measurements are recorded for comparison'
                },
                {
                    action: 'Apply the fix and measure performance metrics under identical conditions',
                    expected: 'Post-fix performance measurements are collected'
                },
                {
                    action: 'Compare performance metrics (response time, throughput, resource usage)',
                    expected: 'Performance impact is within acceptable thresholds (no degradation > 5%)'
                },
                {
                    action: 'Test performance under peak load conditions',
                    expected: 'System maintains acceptable performance levels under high load'
                },
                {
                    action: 'Monitor system behavior over extended period',
                    expected: 'No performance degradation occurs over time'
                }
            ]
        });

        // Test case 5: User Experience Validation
        testCases.push({
            title: `User Experience Validation - ${bugTitle}`,
            description: 'Ensure that the bug fix provides a good user experience and meets business requirements',
            priority: 'High',
            category: 'User Experience',
            steps: [
                {
                    action: 'Test the fixed functionality from end-user perspective',
                    expected: 'User can complete their intended workflow without issues'
                },
                {
                    action: 'Verify that error messages and user feedback are clear and helpful',
                    expected: 'Users receive appropriate guidance when errors occur'
                },
                {
                    action: 'Test accessibility compliance of the fixed functionality',
                    expected: 'Fix maintains or improves accessibility standards'
                },
                {
                    action: 'Validate that the fix aligns with business requirements and acceptance criteria',
                    expected: 'Fixed functionality meets all specified business requirements'
                },
                {
                    action: 'Collect feedback from stakeholders and end users',
                    expected: 'User satisfaction with the fix is positive and meets expectations'
                }
            ]
        });

        // Test case 6: Regression Prevention
        testCases.push({
            title: `Regression Prevention - ${bugTitle}`,
            description: 'Establish automated tests and monitoring to prevent regression of this bug',
            priority: 'Medium',
            category: 'Regression Prevention',
            steps: [
                {
                    action: 'Create automated test cases covering the bug scenario',
                    expected: 'Automated tests are implemented and pass consistently'
                },
                {
                    action: 'Integrate automated tests into CI/CD pipeline',
                    expected: 'Tests run automatically on every code deployment'
                },
                {
                    action: 'Set up monitoring alerts for conditions that could trigger the bug',
                    expected: 'Monitoring systems can detect early signs of bug regression'
                },
                {
                    action: 'Document the bug fix and lessons learned for future reference',
                    expected: 'Knowledge base is updated with bug details and resolution approach'
                },
                {
                    action: 'Train team members on identifying and preventing similar issues',
                    expected: 'Team knowledge is enhanced to prevent similar bugs in the future'
                }
            ]
        });

        console.log(`✅ Generated ${testCases.length} comprehensive test cases`);

        // Create Excel file with test cases
        const workbook = XLSX.utils.book_new();
        
        // Prepare data for Excel
        const excelData = testCases.flatMap(testCase => 
            testCase.steps.map((step, index) => ({
                'Test Case ID': `TC-189675-${testCases.indexOf(testCase) + 1}`,
                'Test Case Title': testCase.title,
                'Description': testCase.description,
                'Priority': testCase.priority,
                'Category': testCase.category,
                'Step Number': index + 1,
                'Action': step.action,
                'Expected Result': step.expected,
                'Status': 'Not Executed',
                'Actual Result': '',
                'Notes': ''
            }))
        );

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        
        // Auto-size columns
        const colWidths = [
            { wch: 15 }, // Test Case ID
            { wch: 40 }, // Test Case Title  
            { wch: 50 }, // Description
            { wch: 10 }, // Priority
            { wch: 15 }, // Category
            { wch: 8 },  // Step Number
            { wch: 60 }, // Action
            { wch: 60 }, // Expected Result
            { wch: 15 }, // Status
            { wch: 50 }, // Actual Result
            { wch: 30 }  // Notes
        ];
        worksheet['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Bug189675_TestCases');
        
        const fileName = `Bug189675_TestCases_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(workbook, fileName);
        
        console.log(`📊 Excel file created: ${fileName}`);
        console.log(`📝 Total test steps: ${excelData.length}`);
        
        // Create summary report
        const summary = {
            bugId: 189675,
            bugTitle: bugTitle,
            testCasesGenerated: testCases.length,
            totalSteps: excelData.length,
            categories: [...new Set(testCases.map(tc => tc.category))],
            priorities: [...new Set(testCases.map(tc => tc.priority))],
            generatedDate: new Date().toISOString(),
            fileName: fileName
        };
        
        fs.writeFileSync(`Bug189675_TestSummary_${new Date().toISOString().slice(0, 10)}.json`, 
                        JSON.stringify(summary, null, 2));
        
        console.log('📋 Summary:');
        console.log(`   - Bug ID: ${summary.bugId}`);
        console.log(`   - Test Cases: ${summary.testCasesGenerated}`);
        console.log(`   - Total Steps: ${summary.totalSteps}`);
        console.log(`   - Categories: ${summary.categories.join(', ')}`);
        console.log(`   - Priorities: ${summary.priorities.join(', ')}`);
        
        return summary;
        
    } catch (error: any) {
        console.error('❌ Error generating test cases:', error.message);
        if (error.statusCode) {
            console.error(`   Status Code: ${error.statusCode}`);
        }
        
        // If we can't fetch the bug details, create generic test cases
        console.log('⚠️  Unable to fetch bug details. Creating generic bug test cases...');
        return generateGenericBugTestCases();
    }
}

async function generateGenericBugTestCases() {
    console.log('🧪 Generating generic test cases for Bug 189675...');
    
    const testCases: TestCase[] = [
        {
            title: 'Bug 189675 - Reproduction Test',
            description: 'Attempt to reproduce Bug 189675 using available information',
            priority: 'High',
            category: 'Bug Reproduction',
            steps: [
                {
                    action: 'Review Bug 189675 details and requirements',
                    expected: 'Understanding of the bug scope and impact is established'
                },
                {
                    action: 'Identify and set up test environment conditions',
                    expected: 'Test environment is prepared according to bug context'
                },
                {
                    action: 'Execute steps to reproduce the reported issue',
                    expected: 'Bug behavior is observed or absence is confirmed'
                },
                {
                    action: 'Document findings and compare with expected behavior',
                    expected: 'Clear documentation of actual vs expected results is created'
                }
            ]
        },
        {
            title: 'Bug 189675 - Fix Verification Test',
            description: 'Verify that any implemented fix resolves Bug 189675',
            priority: 'Critical',
            category: 'Fix Verification',
            steps: [
                {
                    action: 'Confirm that fix has been applied to test environment',
                    expected: 'Fix deployment is verified and environment is ready for testing'
                },
                {
                    action: 'Re-execute reproduction steps to verify fix effectiveness',
                    expected: 'Previously observed bug behavior no longer occurs'
                },
                {
                    action: 'Test related functionality to ensure no regression',
                    expected: 'All related features continue to work as expected'
                },
                {
                    action: 'Perform user acceptance testing of the fixed functionality',
                    expected: 'End-user workflows are successful and meet business requirements'
                }
            ]
        }
    ];

    // Create Excel file
    const workbook = XLSX.utils.book_new();
    const excelData = testCases.flatMap(testCase => 
        testCase.steps.map((step, index) => ({
            'Test Case ID': `TC-189675-${testCases.indexOf(testCase) + 1}`,
            'Test Case Title': testCase.title,
            'Description': testCase.description,
            'Priority': testCase.priority,
            'Category': testCase.category,
            'Step Number': index + 1,
            'Action': step.action,
            'Expected Result': step.expected,
            'Status': 'Not Executed',
            'Actual Result': '',
            'Notes': ''
        }))
    );

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const colWidths = [
        { wch: 15 }, { wch: 40 }, { wch: 50 }, { wch: 10 }, { wch: 15 }, 
        { wch: 8 }, { wch: 60 }, { wch: 60 }, { wch: 15 }, { wch: 50 }, { wch: 30 }
    ];
    worksheet['!cols'] = colWidths;
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Bug189675_GenericTests');
    
    const fileName = `Bug189675_Generic_TestCases_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    console.log(`📊 Generic test cases Excel file created: ${fileName}`);
    console.log(`📝 Total test steps: ${excelData.length}`);
    
    return {
        bugId: 189675,
        bugTitle: 'Bug 189675 (Generic Tests)',
        testCasesGenerated: testCases.length,
        totalSteps: excelData.length,
        fileName: fileName,
        note: 'Generic test cases created due to API access issues'
    };
}

// Run the test case generation
if (require.main === module) {
    generateBugTestCases()
        .then(summary => {
            console.log('\n✅ Test case generation completed successfully!');
            console.log('📁 Files created:');
            console.log(`   - ${summary.fileName}`);
            if (summary.fileName.includes('Generic')) {
                console.log('\n⚠️  Note: Generic test cases were created due to API access limitations.');
                console.log('   Please review and customize based on actual bug details.');
            }
        })
        .catch(error => {
            console.error('\n❌ Test case generation failed:', error.message);
            process.exit(1);
        });
}

export { generateBugTestCases, generateGenericBugTestCases };
