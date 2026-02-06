import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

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

class InteractiveTestCaseGenerator182659 {
    private rl: readline.Interface;

    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
    }

    private question(query: string): Promise<string> {
        return new Promise((resolve) => {
            this.rl.question(query, resolve);
        });
    }

    async collectStoryDetails(): Promise<StoryDetails> {
        console.log('🔍 Collecting Story Details for 182659');
        console.log('=====================================\n');
        
        const title = await this.question('📝 Enter story title: ');
        const description = await this.question('📄 Enter story description: ');
        const acceptanceCriteria = await this.question('✅ Enter acceptance criteria: ');
        const state = await this.question('📊 Enter current state (e.g., In Development, In Test): ');
        const priority = await this.question('⭐ Enter priority (1-4, where 1=Critical): ');
        const storyPoints = await this.question('📏 Enter story points: ');
        const assignedTo = await this.question('👤 Enter assigned to: ');
        const iteration = await this.question('🔄 Enter iteration (e.g., Cadency\\Sprint 88): ');
        const area = await this.question('📁 Enter area path (e.g., Cadency\\Close and Compliance): ');
        const tagsInput = await this.question('🏷️ Enter tags (comma-separated): ');
        
        const tags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        
        return {
            id: 182659,
            title: title.trim(),
            description: description.trim(),
            acceptanceCriteria: acceptanceCriteria.trim(),
            state: state.trim(),
            priority: parseInt(priority) || 2,
            storyPoints: parseInt(storyPoints) || 0,
            assignedTo: assignedTo.trim(),
            iteration: iteration.trim(),
            area: area.trim(),
            tags: tags
        };
    }

    generateTestCases(story: StoryDetails): TestCase[] {
        const testCases: TestCase[] = [];
        let testCaseCounter = 1;

        // Analyze story content to determine test case types
        const storyContent = `${story.title} ${story.description} ${story.acceptanceCriteria}`.toLowerCase();
        const isBug = storyContent.includes('bug') || storyContent.includes('fix') || storyContent.includes('error') || storyContent.includes('issue');
        
        if (isBug) {
            // Bug-specific test cases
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
                mapsToAC: story.acceptanceCriteria.substring(0, 50) + '...' || 'Primary Bug Resolution'
            });
            testCaseCounter++;

            // Root cause verification
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify Root Cause Resolution`,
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
        } else {
            // Regular feature test cases
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify ${story.title} - Core Functionality`,
                description: `Validate the primary functionality described in story ${story.id}`,
                priority: 'High',
                type: 'Functional',
                preconditions: 'User has appropriate permissions and test environment is ready',
                steps: [
                    { action: 'Navigate to the relevant section/page', expected: 'Page loads successfully' },
                    { action: 'Execute the primary workflow described in the story', expected: 'Workflow completes as expected' },
                    { action: 'Verify the expected outcome is achieved', expected: 'Expected results are displayed correctly' },
                    { action: 'Confirm all acceptance criteria are met', expected: 'All acceptance criteria pass validation' }
                ],
                expectedResult: 'The functionality works as described in the story requirements',
                category: 'Core Functionality',
                mapsToAC: story.acceptanceCriteria.substring(0, 50) + '...' || 'Primary Requirements'
            });
            testCaseCounter++;

            // Positive scenarios
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify Positive Scenarios`,
                description: `Test valid inputs and happy path scenarios for story ${story.id}`,
                priority: 'High',
                type: 'Positive Testing',
                preconditions: 'Valid test data is available and system is accessible',
                steps: [
                    { action: 'Provide valid inputs according to requirements', expected: 'System accepts valid inputs' },
                    { action: 'Execute the complete workflow with valid data', expected: 'Process completes successfully' },
                    { action: 'Verify success messages and outcomes', expected: 'Appropriate success feedback is provided' },
                    { action: 'Confirm data is processed correctly', expected: 'All data processing is accurate' }
                ],
                expectedResult: 'All positive scenarios execute successfully with expected results',
                category: 'Positive Testing',
                mapsToAC: 'Valid Input Handling'
            });
            testCaseCounter++;
        }

        // Common test cases for all stories
        
        // Negative testing
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Negative Scenarios and Error Handling`,
            description: `Test invalid inputs and error conditions for story ${story.id}`,
            priority: 'Medium',
            type: 'Negative Testing',
            preconditions: 'System is accessible and various invalid test scenarios can be executed',
            steps: [
                { action: 'Provide invalid or missing required inputs', expected: 'System displays appropriate validation errors' },
                { action: 'Test boundary conditions and edge cases', expected: 'System handles edge cases gracefully' },
                { action: 'Verify error messages are clear and helpful', expected: 'Error messages guide user appropriately' },
                { action: 'Confirm system remains stable after errors', expected: 'System recovers properly from error conditions' }
            ],
            expectedResult: 'All error conditions are handled gracefully with appropriate user feedback',
            category: 'Error Handling',
            mapsToAC: 'Error Validation'
        });
        testCaseCounter++;

        // UI/UX validation if applicable
        if (storyContent.includes('ui') || storyContent.includes('interface') || storyContent.includes('display') || 
            storyContent.includes('page') || storyContent.includes('form') || storyContent.includes('screen')) {
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify UI/UX Elements and User Experience`,
                description: `Validate user interface elements and user experience for story ${story.id}`,
                priority: 'Medium',
                type: 'UI/UX Testing',
                preconditions: 'Application is accessible and UI elements are available',
                steps: [
                    { action: 'Verify all required UI elements are present and visible', expected: 'All UI components display correctly' },
                    { action: 'Check layout, alignment, and visual appearance', expected: 'Visual design matches requirements' },
                    { action: 'Test user interactions and navigation flow', expected: 'User interactions work intuitively' },
                    { action: 'Verify responsive design and accessibility compliance', expected: 'Interface is accessible and responsive' }
                ],
                expectedResult: 'UI/UX elements meet design requirements and provide good user experience',
                category: 'UI/UX Validation',
                mapsToAC: 'Interface Requirements'
            });
            testCaseCounter++;
        }

        // Security validation if applicable
        if (storyContent.includes('security') || storyContent.includes('permission') || storyContent.includes('auth') || 
            storyContent.includes('access') || storyContent.includes('login') || storyContent.includes('role')) {
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify Security and Access Controls`,
                description: `Validate security measures and permission controls for story ${story.id}`,
                priority: 'High',
                type: 'Security Testing',
                preconditions: 'Different user roles and permissions are available for testing',
                steps: [
                    { action: 'Test access with authorized user credentials', expected: 'Authorized users can access functionality' },
                    { action: 'Verify unauthorized users are blocked appropriately', expected: 'Unauthorized access is prevented' },
                    { action: 'Test session management and timeout scenarios', expected: 'Session security is maintained' },
                    { action: 'Verify audit logging of security-related actions', expected: 'Security events are logged appropriately' }
                ],
                expectedResult: 'Security requirements are met and unauthorized access is prevented',
                category: 'Security Testing',
                mapsToAC: 'Security Requirements'
            });
            testCaseCounter++;
        }

        // Regression testing
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify No Regression in Existing Functionality`,
            description: `Ensure existing functionality remains intact after implementing story ${story.id}`,
            priority: 'High',
            type: 'Regression Testing',
            preconditions: 'Existing functionality is documented and baseline tests are available',
            steps: [
                { action: 'Identify existing functionality that might be affected by changes', expected: 'Related functionality is identified' },
                { action: 'Execute regression test suite for related features', expected: 'Related features continue to work' },
                { action: 'Verify core application functionality remains intact', expected: 'Core functionality is unaffected' },
                { action: 'Test integration points and data flows', expected: 'Integrations work as before' }
            ],
            expectedResult: 'All existing functionality continues to work without any regression',
            category: 'Regression Testing',
            mapsToAC: 'No Impact on Existing Features'
        });
        testCaseCounter++;

        // Performance validation
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Performance and Response Times`,
            description: `Validate performance characteristics for story ${story.id}`,
            priority: 'Medium',
            type: 'Performance Testing',
            preconditions: 'System is under normal load and performance monitoring tools are available',
            steps: [
                { action: 'Execute functionality multiple times to measure response time', expected: 'Response times are within acceptable limits' },
                { action: 'Test with varying load conditions', expected: 'Performance remains stable under load' },
                { action: 'Monitor system resource usage during execution', expected: 'Resource usage is within expected parameters' },
                { action: 'Verify no memory leaks or performance degradation', expected: 'System maintains performance over time' }
            ],
            expectedResult: 'Performance meets acceptable standards and requirements',
            category: 'Performance Testing',
            mapsToAC: 'Performance Requirements'
        });
        testCaseCounter++;

        // Browser compatibility
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify Cross-Browser Compatibility`,
            description: `Validate functionality across different browsers for story ${story.id}`,
            priority: 'Medium',
            type: 'Compatibility Testing',
            preconditions: 'Multiple browsers are available (Chrome, Firefox, Edge, Safari)',
            steps: [
                { action: 'Test functionality in Google Chrome', expected: 'Features work correctly in Chrome' },
                { action: 'Test functionality in Mozilla Firefox', expected: 'Features work correctly in Firefox' },
                { action: 'Test functionality in Microsoft Edge', expected: 'Features work correctly in Edge' },
                { action: 'Compare behavior and visual appearance across browsers', expected: 'Consistent behavior across all browsers' }
            ],
            expectedResult: 'Functionality works consistently across all supported browsers',
            category: 'Browser Compatibility',
            mapsToAC: 'Cross-Browser Support'
        });

        return testCases;
    }

    async generateExcelFile(story: StoryDetails, testCases: TestCase[]): Promise<string> {
        const workbook = XLSX.utils.book_new();
        
        // Create test cases worksheet
        const testCaseData = [
            ['Test Case ID', 'Title', 'Description', 'Type', 'Priority', 'Category', 'Preconditions', 'Test Steps', 'Expected Result', 'Maps to AC'],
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
        testCaseWorksheet['!cols'] = [
            { width: 18 }, { width: 50 }, { width: 40 }, { width: 18 }, { width: 12 },
            { width: 22 }, { width: 35 }, { width: 70 }, { width: 45 }, { width: 25 }
        ];

        if (!testCaseWorksheet['!rows']) testCaseWorksheet['!rows'] = [];
        for (let i = 1; i <= testCases.length; i++) {
            testCaseWorksheet['!rows'][i] = { hpt: 150 };
        }

        XLSX.utils.book_append_sheet(workbook, testCaseWorksheet, 'Test Cases');

        // Create story summary worksheet
        const summaryData = [
            ['Field', 'Value'],
            ['Story ID', story.id],
            ['Title', story.title],
            ['Description', story.description],
            ['Acceptance Criteria', story.acceptanceCriteria],
            ['State', story.state],
            ['Priority', story.priority],
            ['Story Points', story.storyPoints],
            ['Assigned To', story.assignedTo],
            ['Iteration', story.iteration],
            ['Area Path', story.area],
            ['Tags', story.tags.join(', ')],
            ['Total Test Cases', testCases.length],
            ['Generated On', new Date().toLocaleString()]
        ];

        const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
        summaryWorksheet['!cols'] = [{ width: 25 }, { width: 60 }];
        XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Story Summary');

        // Create VSTS import format worksheet
        const vstsData = [
            ['Work Item Type', 'Title 1', 'Step Action', 'Step Expected', 'Priority 1', 'Assigned To'],
            ...testCases.flatMap(tc => 
                tc.steps.map((step, stepIndex) => [
                    stepIndex === 0 ? 'Test Case' : '',
                    stepIndex === 0 ? tc.title : '',
                    step.action,
                    step.expected,
                    stepIndex === 0 ? tc.priority : '',
                    stepIndex === 0 ? story.assignedTo : ''
                ])
            )
        ];

        const vstsWorksheet = XLSX.utils.aoa_to_sheet(vstsData);
        vstsWorksheet['!cols'] = [
            { width: 15 }, { width: 50 }, { width: 50 }, { width: 50 }, { width: 12 }, { width: 25 }
        ];
        XLSX.utils.book_append_sheet(workbook, vstsWorksheet, 'VSTS Import Format');

        // Save the file
        const timestamp = Date.now();
        const fileName = `TestCases_Story182659_${timestamp}.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        XLSX.writeFile(workbook, filePath);
        
        return filePath;
    }

    async run() {
        try {
            const story = await this.collectStoryDetails();
            
            console.log('\n✅ Story details collected successfully!');
            console.log('🧪 Generating test cases based on story content...\n');
            
            const testCases = this.generateTestCases(story);
            
            console.log(`✓ Generated ${testCases.length} test cases:`);
            testCases.forEach((tc, index) => {
                console.log(`  ${index + 1}. ${tc.title} (${tc.type} - ${tc.priority})`);
            });

            console.log('\n📄 Creating Excel file...');
            const filePath = await this.generateExcelFile(story, testCases);

            console.log(`\n🎉 Test case generation completed!`);
            console.log(`📊 Excel File: ${path.basename(filePath)}`);
            console.log(`📋 Total Test Cases: ${testCases.length}`);
            
        } catch (error) {
            console.error('❌ Error during test case generation:', error);
        } finally {
            this.rl.close();
        }
    }
}

// Execute the generator
const generator = new InteractiveTestCaseGenerator182659();
generator.run().catch(console.error);