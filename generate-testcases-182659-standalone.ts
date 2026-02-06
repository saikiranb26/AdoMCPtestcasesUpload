import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

interface TestCase {
    id: string;
    title: string;
    description: string;
    priority: string;
    type: string;
    preconditions: string;
    steps: Array<{ action: string; expected: string }>;
    expectedResult: string;
    category: string;
    mapsToAC: string;
}

interface StoryDetails {
    id: number;
    title: string;
    description: string;
    acceptanceCriteria: string;
    state: string;
    priority: number;
    storyPoints: number;
    assignedTo: string;
    iteration: string;
    area: string;
    tags: string[];
}

// Mock story details for 182659 - Update these with actual story details
const mockStory182659: StoryDetails = {
    id: 182659,
    title: "Bug Fix - [Update with actual title]",
    description: "Bug description - [Update with actual description from Azure DevOps]",
    acceptanceCriteria: "Acceptance criteria - [Update with actual AC from Azure DevOps]",
    state: "In Development",
    priority: 2,
    storyPoints: 3,
    assignedTo: "[Update with actual assignee]",
    iteration: "Cadency\\Sprint 88",
    area: "Cadency\\[Update with actual area]",
    tags: ["Bug", "Priority"]
};

class StandaloneTestCaseGenerator182659 {
    
    generateTestCases(story: StoryDetails): TestCase[] {
        const testCases: TestCase[] = [];
        let testCaseCounter = 1;

        // Bug verification test - Primary test for bug fixes
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Bug Fix - ${story.title}`,
            description: `Validate that the bug described in story ${story.id} has been resolved`,
            priority: 'Critical',
            type: 'Bug Verification',
            preconditions: 'Bug reproduction steps are known and test environment is ready',
            steps: [
                { action: 'Set up test environment with conditions that previously caused the bug', expected: 'Environment is ready for testing' },
                { action: 'Execute the exact steps that previously reproduced the bug', expected: 'Steps execute without the previous bug occurring' },
                { action: 'Verify the expected behavior now occurs correctly', expected: 'Correct behavior is observed' },
                { action: 'Confirm no error messages or unexpected behavior', expected: 'No errors or issues are present' }
            ],
            expectedResult: 'The bug is completely resolved and expected functionality works correctly',
            category: 'Bug Fix Validation',
            mapsToAC: 'Primary Bug Resolution'
        });
        testCaseCounter++;

        // Root cause verification
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Root Cause Resolution - ${story.title}`,
            description: `Confirm that the root cause of the bug has been properly addressed`,
            priority: 'High',
            type: 'Root Cause Verification',
            preconditions: 'Understanding of the root cause and fix implementation is available',
            steps: [
                { action: 'Review the implemented fix against the identified root cause', expected: 'Fix addresses the root cause appropriately' },
                { action: 'Test edge cases and boundary conditions related to the root cause', expected: 'Edge cases are handled correctly' },
                { action: 'Verify the fix doesn\'t introduce new issues in related areas', expected: 'No new issues are introduced' },
                { action: 'Confirm proper error handling is in place', expected: 'Appropriate error handling is implemented' }
            ],
            expectedResult: 'Root cause is properly addressed without introducing side effects',
            category: 'Root Cause Analysis',
            mapsToAC: 'Technical Solution Validation'
        });
        testCaseCounter++;

        // Regression testing for bug fix
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify No Regression Introduced by Bug Fix`,
            description: `Ensure the bug fix doesn\'t break existing functionality`,
            priority: 'High',
            type: 'Regression',
            preconditions: 'Baseline functionality is documented and regression test suite is available',
            steps: [
                { action: 'Execute regression tests for functionality related to the bug fix', expected: 'Related functionality works as before' },
                { action: 'Test core workflows that might be affected by the changes', expected: 'Core workflows remain intact' },
                { action: 'Verify integration points and data flows are not impacted', expected: 'Integrations work correctly' },
                { action: 'Confirm performance has not degraded', expected: 'Performance remains acceptable' }
            ],
            expectedResult: 'All existing functionality continues to work without any regression',
            category: 'Regression Testing',
            mapsToAC: 'No Impact on Existing Features'
        });
        testCaseCounter++;

        // User workflow validation
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify End-to-End User Workflow After Bug Fix`,
            description: `Validate complete user workflows that were affected by the bug`,
            priority: 'High',
            type: 'End-to-End',
            preconditions: 'User workflows are documented and test data is available',
            steps: [
                { action: 'Execute complete user workflow from start to finish', expected: 'Workflow completes successfully' },
                { action: 'Verify all intermediate steps work correctly', expected: 'Each step functions as expected' },
                { action: 'Confirm data integrity throughout the workflow', expected: 'Data remains consistent and accurate' },
                { action: 'Validate user experience and interface interactions', expected: 'User experience is smooth and intuitive' }
            ],
            expectedResult: 'Complete user workflows function correctly without the previous bug',
            category: 'User Workflow',
            mapsToAC: 'User Experience Validation'
        });
        testCaseCounter++;

        // Data integrity verification
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Data Integrity After Bug Fix`,
            description: `Ensure data remains consistent and accurate after the bug fix`,
            priority: 'Medium',
            type: 'Data Validation',
            preconditions: 'Test data sets are available and data validation tools are accessible',
            steps: [
                { action: 'Execute operations that manipulate or process data', expected: 'Data operations complete successfully' },
                { action: 'Verify data accuracy and consistency after operations', expected: 'Data remains accurate and consistent' },
                { action: 'Check for any data corruption or loss', expected: 'No data corruption or loss occurs' },
                { action: 'Validate data relationships and constraints are maintained', expected: 'Data relationships remain valid' }
            ],
            expectedResult: 'All data operations maintain integrity and accuracy',
            category: 'Data Integrity',
            mapsToAC: 'Data Consistency'
        });
        testCaseCounter++;

        // Error handling validation
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Improved Error Handling`,
            description: `Validate that error conditions are now handled appropriately`,
            priority: 'Medium',
            type: 'Error Handling',
            preconditions: 'Error scenarios are identified and system is accessible',
            steps: [
                { action: 'Trigger error conditions that previously caused the bug', expected: 'Errors are handled gracefully' },
                { action: 'Verify appropriate error messages are displayed', expected: 'Clear, helpful error messages appear' },
                { action: 'Confirm system remains stable after error conditions', expected: 'System recovers properly from errors' },
                { action: 'Test error logging and monitoring capabilities', expected: 'Errors are logged appropriately for troubleshooting' }
            ],
            expectedResult: 'All error conditions are handled properly with appropriate user feedback',
            category: 'Error Handling',
            mapsToAC: 'Error Management'
        });
        testCaseCounter++;

        // Performance validation
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Performance After Bug Fix`,
            description: `Ensure the bug fix doesn\'t negatively impact system performance`,
            priority: 'Medium',
            type: 'Performance',
            preconditions: 'Performance baseline is established and monitoring tools are available',
            steps: [
                { action: 'Execute performance tests for the affected functionality', expected: 'Performance meets or exceeds baseline' },
                { action: 'Monitor system resource usage during operations', expected: 'Resource usage is within acceptable limits' },
                { action: 'Test under normal and peak load conditions', expected: 'System performs well under various load conditions' },
                { action: 'Verify no memory leaks or performance degradation over time', expected: 'No performance issues are introduced' }
            ],
            expectedResult: 'System performance is maintained or improved after the bug fix',
            category: 'Performance Testing',
            mapsToAC: 'Performance Requirements'
        });
        testCaseCounter++;

        // Browser/Environment compatibility
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Bug Fix Across Different Environments`,
            description: `Validate the bug fix works consistently across different environments`,
            priority: 'Medium',
            type: 'Compatibility',
            preconditions: 'Multiple test environments are available (browsers, OS, devices)',
            steps: [
                { action: 'Test the bug fix in different browsers (Chrome, Firefox, Edge)', expected: 'Fix works consistently across browsers' },
                { action: 'Verify functionality on different operating systems', expected: 'Cross-platform compatibility is maintained' },
                { action: 'Test on different device types if applicable (desktop, mobile)', expected: 'Fix works on all supported devices' },
                { action: 'Validate in different environment configurations', expected: 'Consistent behavior across environments' }
            ],
            expectedResult: 'Bug fix works consistently across all supported environments',
            category: 'Environment Compatibility',
            mapsToAC: 'Cross-Platform Support'
        });

        return testCases;
    }

    async generateExcelFile(story: StoryDetails, testCases: TestCase[]): Promise<string> {
        const workbook = XLSX.utils.book_new();
        
        // Create test cases worksheet
        const testCaseData = [
            // Headers
            ['Test Case ID', 'Title', 'Description', 'Type', 'Priority', 'Category', 'Preconditions', 'Test Steps', 'Expected Result', 'Maps to AC'],
            // Data rows
            ...testCases.map(tc => [
                tc.id,
                tc.title,
                tc.description,
                tc.type,
                tc.priority,
                tc.category,
                tc.preconditions,
                tc.steps.map((step, index) => `${index + 1}. Action: ${step.action}\n   Expected: ${step.expected}`).join('\n\n'),
                tc.expectedResult,
                tc.mapsToAC
            ])
        ];

        const testCaseWorksheet = XLSX.utils.aoa_to_sheet(testCaseData);
        
        // Set column widths for better readability
        testCaseWorksheet['!cols'] = [
            { width: 18 }, // Test Case ID
            { width: 50 }, // Title
            { width: 40 }, // Description
            { width: 18 }, // Type
            { width: 12 }, // Priority
            { width: 22 }, // Category
            { width: 35 }, // Preconditions
            { width: 70 }, // Test Steps
            { width: 45 }, // Expected Result
            { width: 25 }  // Maps to AC
        ];

        // Set row heights for test steps
        if (!testCaseWorksheet['!rows']) testCaseWorksheet['!rows'] = [];
        for (let i = 1; i <= testCases.length; i++) {
            testCaseWorksheet['!rows'][i] = { hpt: 150 }; // Set height for test case rows
        }

        XLSX.utils.book_append_sheet(workbook, testCaseWorksheet, 'Test Cases');

        // Create story summary worksheet
        const summaryData = [
            ['Field', 'Value'],
            ['Story ID', story.id],
            ['Title', story.title],
            ['Description', story.description || 'N/A'],
            ['Acceptance Criteria', story.acceptanceCriteria || 'N/A'],
            ['State', story.state],
            ['Priority', story.priority],
            ['Story Points', story.storyPoints],
            ['Assigned To', story.assignedTo],
            ['Iteration', story.iteration],
            ['Area Path', story.area],
            ['Tags', story.tags.join(', ')],
            ['Total Test Cases', testCases.length],
            ['Generated On', new Date().toLocaleString()],
            ['Generated By', 'Automated Test Case Generator'],
            ['Notes', 'Update story details with actual values from Azure DevOps']
        ];

        const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
        summaryWorksheet['!cols'] = [{ width: 25 }, { width: 60 }];
        XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Story Summary');

        // Create test case breakdown worksheet
        const categoryBreakdown = testCases.reduce((acc, tc) => {
            acc[tc.category] = acc[tc.category] || [];
            acc[tc.category].push(tc.id);
            return acc;
        }, {} as Record<string, string[]>);

        const typeBreakdown = testCases.reduce((acc, tc) => {
            acc[tc.type] = acc[tc.type] || [];
            acc[tc.type].push(tc.id);
            return acc;
        }, {} as Record<string, string[]>);

        const priorityBreakdown = testCases.reduce((acc, tc) => {
            acc[tc.priority] = acc[tc.priority] || [];
            acc[tc.priority].push(tc.id);
            return acc;
        }, {} as Record<string, string[]>);

        const breakdownData = [
            ['Breakdown Type', 'Category/Type/Priority', 'Count', 'Test Case IDs'],
            ['', '', '', ''],
            ['BY CATEGORY', '', '', ''],
            ...Object.entries(categoryBreakdown).map(([category, ids]) => ['Category', category, ids.length, ids.join(', ')]),
            ['', '', '', ''],
            ['BY TYPE', '', '', ''],
            ...Object.entries(typeBreakdown).map(([type, ids]) => ['Type', type, ids.length, ids.join(', ')]),
            ['', '', '', ''],
            ['BY PRIORITY', '', '', ''],
            ...Object.entries(priorityBreakdown).map(([priority, ids]) => ['Priority', priority, ids.length, ids.join(', ')])
        ];

        const breakdownWorksheet = XLSX.utils.aoa_to_sheet(breakdownData);
        breakdownWorksheet['!cols'] = [{ width: 15 }, { width: 25 }, { width: 10 }, { width: 60 }];
        XLSX.utils.book_append_sheet(workbook, breakdownWorksheet, 'Test Coverage');

        // Create VSTS import format worksheet
        const vstsData = [
            // Headers for VSTS import
            ['Work Item Type', 'Title 1', 'Step Action', 'Step Expected', 'Priority 1', 'Assigned To'],
            // Data rows for each test case
            ...testCases.flatMap(tc => 
                tc.steps.map((step, stepIndex) => [
                    stepIndex === 0 ? 'Test Case' : '', // Only set work item type for first step
                    stepIndex === 0 ? tc.title : '', // Only set title for first step
                    step.action,
                    step.expected,
                    stepIndex === 0 ? tc.priority : '', // Only set priority for first step
                    stepIndex === 0 ? story.assignedTo : '' // Only set assignee for first step
                ])
            )
        ];

        const vstsWorksheet = XLSX.utils.aoa_to_sheet(vstsData);
        vstsWorksheet['!cols'] = [
            { width: 15 }, // Work Item Type
            { width: 50 }, // Title
            { width: 50 }, // Step Action
            { width: 50 }, // Step Expected
            { width: 12 }, // Priority
            { width: 25 }  // Assigned To
        ];
        XLSX.utils.book_append_sheet(workbook, vstsWorksheet, 'VSTS Import Format');

        // Save the file
        const timestamp = Date.now();
        const fileName = `TestCases_Bug182659_${timestamp}.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        XLSX.writeFile(workbook, filePath);
        
        return filePath;
    }

    async run() {
        try {
            console.log('🐛 Bug Test Case Generator for Story 182659');
            console.log('============================================\n');
            
            console.log('📋 Using mock story details (update with actual values):');
            console.log(`   Story ID: ${mockStory182659.id}`);
            console.log(`   Title: ${mockStory182659.title}`);
            console.log(`   State: ${mockStory182659.state}`);
            console.log(`   Priority: ${mockStory182659.priority}`);
            console.log(`   Assigned To: ${mockStory182659.assignedTo}`);
            
            console.log('\n🧪 Generating bug-specific test cases...');
            const testCases = this.generateTestCases(mockStory182659);
            
            console.log(`✓ Generated ${testCases.length} test cases:`);
            testCases.forEach((tc, index) => {
                console.log(`  ${index + 1}. ${tc.title}`);
                console.log(`     Type: ${tc.type}, Priority: ${tc.priority}, Category: ${tc.category}`);
            });

            console.log('\n📄 Creating Excel file with multiple worksheets...');
            const filePath = await this.generateExcelFile(mockStory182659, testCases);

            console.log('\n🎉 Test case generation completed successfully!');
            console.log(`\n📊 Excel File Generated: ${path.basename(filePath)}`);
            console.log('📋 Worksheets included:');
            console.log('   1. Test Cases - Detailed test cases with steps');
            console.log('   2. Story Summary - Story information and metadata');
            console.log('   3. Test Coverage - Test case breakdown by category/type/priority');
            console.log('   4. VSTS Import Format - Ready for Azure DevOps import');
            
            console.log('\n⚠️  IMPORTANT NEXT STEPS:');
            console.log('   1. Open the generated Excel file');
            console.log('   2. Update the Story Summary worksheet with actual story details from Azure DevOps');
            console.log('   3. Review and customize test cases based on actual bug details');
            console.log('   4. Use the VSTS Import Format worksheet for bulk import to Azure DevOps');
            
        } catch (error) {
            console.error('❌ Error during test case generation:', error);
            throw error;
        }
    }
}

// Execute the generator
const generator = new StandaloneTestCaseGenerator182659();
generator.run().catch(console.error);

export { StandaloneTestCaseGenerator182659, TestCase, StoryDetails };