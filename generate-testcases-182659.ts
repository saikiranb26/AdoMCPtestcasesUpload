import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project
};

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

class TestCaseGenerator182659 {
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

    async fetchStory(storyId: number): Promise<StoryDetails> {
        try {
            console.log(`📋 Fetching Story ${storyId}...`);
            const story = await this.witApi.getWorkItem(storyId, undefined, undefined, undefined, CONFIG.project);
            
            if (!story || !story.fields) {
                throw new Error(`Story ${storyId} not found or has no fields`);
            }

            const storyDetails: StoryDetails = {
                id: storyId,
                title: story.fields['System.Title'] || '',
                description: story.fields['System.Description'] || '',
                acceptanceCriteria: story.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '',
                state: story.fields['System.State'] || '',
                priority: story.fields['Microsoft.VSTS.Common.Priority'] || 2,
                storyPoints: story.fields['Microsoft.VSTS.Scheduling.StoryPoints'] || 0,
                assignedTo: story.fields['System.AssignedTo']?.displayName || '',
                iteration: story.fields['System.IterationPath'] || '',
                area: story.fields['System.AreaPath'] || '',
                tags: story.fields['System.Tags'] ? story.fields['System.Tags'].split(';').map((tag: string) => tag.trim()) : []
            };

            console.log(`✓ Found Story: ${storyDetails.title}`);
            console.log(`  State: ${storyDetails.state}`);
            console.log(`  Assigned to: ${storyDetails.assignedTo}`);
            console.log(`  Priority: ${storyDetails.priority}`);
            console.log(`  Story Points: ${storyDetails.storyPoints}`);
            
            return storyDetails;
            
        } catch (error) {
            console.error(`❌ Error fetching story ${storyId}:`, error);
            throw error;
        }
    }

    generateTestCases(story: StoryDetails): TestCase[] {
        const testCases: TestCase[] = [];
        let testCaseCounter = 1;

        // Analyze story content to determine test case types
        const storyContent = `${story.title} ${story.description} ${story.acceptanceCriteria}`.toLowerCase();
        
        // Core functional test case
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
            mapsToAC: 'Primary Requirements'
        });
        testCaseCounter++;

        // Positive test cases
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify ${story.title} - Positive Scenarios`,
            description: `Test valid inputs and happy path scenarios for story ${story.id}`,
            priority: 'High',
            type: 'Functional',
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

        // Negative test cases
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify ${story.title} - Negative Scenarios`,
            description: `Test invalid inputs and error conditions for story ${story.id}`,
            priority: 'Medium',
            type: 'Negative',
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

        // UI/UX specific tests if applicable
        if (storyContent.includes('ui') || storyContent.includes('interface') || storyContent.includes('display') || storyContent.includes('page') || storyContent.includes('form')) {
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify ${story.title} - UI/UX Elements`,
                description: `Validate user interface elements and user experience for story ${story.id}`,
                priority: 'Medium',
                type: 'UI/UX',
                preconditions: 'Application is accessible and UI elements are available',
                steps: [
                    { action: 'Verify all required UI elements are present and visible', expected: 'All UI components display correctly' },
                    { action: 'Check layout, alignment, and visual appearance', expected: 'Visual design matches requirements' },
                    { action: 'Test user interactions and navigation flow', expected: 'User interactions work intuitively' },
                    { action: 'Verify responsive design and accessibility', expected: 'Interface is accessible and responsive' }
                ],
                expectedResult: 'UI/UX elements meet design requirements and provide good user experience',
                category: 'UI/UX Validation',
                mapsToAC: 'Interface Requirements'
            });
            testCaseCounter++;
        }

        // Security tests if applicable
        if (storyContent.includes('security') || storyContent.includes('permission') || storyContent.includes('auth') || storyContent.includes('access') || storyContent.includes('login')) {
            testCases.push({
                id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
                title: `Verify ${story.title} - Security and Permissions`,
                description: `Validate security measures and permission controls for story ${story.id}`,
                priority: 'High',
                type: 'Security',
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

        // Performance tests
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify ${story.title} - Performance and Response Times`,
            description: `Validate performance characteristics for story ${story.id}`,
            priority: 'Medium',
            type: 'Performance',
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

        // Browser compatibility tests
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify ${story.title} - Cross-Browser Compatibility`,
            description: `Validate functionality across different browsers for story ${story.id}`,
            priority: 'Medium',
            type: 'Compatibility',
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
        testCaseCounter++;

        // Regression tests
        testCases.push({
            id: `TC_${story.id}_${String(testCaseCounter).padStart(3, '0')}`,
            title: `Verify ${story.title} - No Regression in Existing Functionality`,
            description: `Ensure existing functionality remains intact after implementing story ${story.id}`,
            priority: 'High',
            type: 'Regression',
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
                tc.steps.map((step, index) => `${index + 1}. ${step.action} | ${step.expected}`).join('\n'),
                tc.expectedResult,
                tc.mapsToAC
            ])
        ];

        const testCaseWorksheet = XLSX.utils.aoa_to_sheet(testCaseData);
        
        // Set column widths
        testCaseWorksheet['!cols'] = [
            { width: 15 }, // Test Case ID
            { width: 50 }, // Title
            { width: 40 }, // Description
            { width: 15 }, // Type
            { width: 10 }, // Priority
            { width: 20 }, // Category
            { width: 30 }, // Preconditions
            { width: 60 }, // Test Steps
            { width: 40 }, // Expected Result
            { width: 25 }  // Maps to AC
        ];

        XLSX.utils.book_append_sheet(workbook, testCaseWorksheet, 'Test Cases');

        // Create story summary worksheet
        const summaryData = [
            ['Field', 'Value'],
            ['Story ID', story.id],
            ['Title', story.title],
            ['Description', story.description],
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
        summaryWorksheet['!cols'] = [{ width: 20 }, { width: 50 }];
        XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Story Summary');

        // Create test case breakdown worksheet
        const breakdownData = [
            ['Category', 'Count', 'Test Case IDs'],
            ...Object.entries(
                testCases.reduce((acc, tc) => {
                    acc[tc.category] = acc[tc.category] || [];
                    acc[tc.category].push(tc.id);
                    return acc;
                }, {} as Record<string, string[]>)
            ).map(([category, ids]) => [category, ids.length, ids.join(', ')])
        ];

        const breakdownWorksheet = XLSX.utils.aoa_to_sheet(breakdownData);
        breakdownWorksheet['!cols'] = [{ width: 25 }, { width: 10 }, { width: 50 }];
        XLSX.utils.book_append_sheet(workbook, breakdownWorksheet, 'Test Coverage');

        // Save the file
        const timestamp = Date.now();
        const fileName = `TestCases_Story${story.id}_${timestamp}.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        XLSX.writeFile(workbook, filePath);
        
        console.log(`\n📊 Excel file generated: ${fileName}`);
        console.log(`📁 Location: ${filePath}`);
        console.log(`📋 Total test cases: ${testCases.length}`);
        
        return filePath;
    }

    async run() {
        try {
            await this.initialize();
            
            const story = await this.fetchStory(182659);
            
            console.log('\n🧪 Generating test cases...');
            const testCases = this.generateTestCases(story);
            
            console.log(`✓ Generated ${testCases.length} test cases:`);
            testCases.forEach((tc, index) => {
                console.log(`  ${index + 1}. ${tc.title} (${tc.type}, ${tc.priority})`);
            });

            console.log('\n📄 Creating Excel file...');
            const filePath = await this.generateExcelFile(story, testCases);

            console.log('\n🎉 Test case generation completed successfully!');
            console.log(`\n📋 Summary for Story ${story.id}:`);
            console.log(`   Title: ${story.title}`);
            console.log(`   State: ${story.state}`);
            console.log(`   Priority: ${story.priority}`);
            console.log(`   Test Cases Generated: ${testCases.length}`);
            console.log(`   Excel File: ${path.basename(filePath)}`);
            
        } catch (error) {
            console.error('❌ Error during test case generation:', error);
            throw error;
        }
    }
}

// Execute if called directly
if (require.main === module) {
    const generator = new TestCaseGenerator182659();
    generator.run().catch(console.error);
}

export { TestCaseGenerator182659, TestCase, StoryDetails };
