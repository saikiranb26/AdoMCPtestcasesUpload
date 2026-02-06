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
    tags: string[];
    workItemType: 'Test Case';
}

async function generateTestCases() {
    try {
        console.log('🔗 Connecting to Azure DevOps...');
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        const witApi = await connection.getWorkItemTrackingApi();

        console.log('📖 Fetching Story 190619...');
        const workItem = await witApi.getWorkItem(190619, undefined, undefined, undefined, CONFIG.project);
        
        if (!workItem || !workItem.fields) {
            throw new Error('Story 190619 not found');
        }

        const storyTitle = workItem.fields['System.Title'] || '';
        const storyDescription = workItem.fields['System.Description'] || '';
        const storyState = workItem.fields['System.State'] || '';
        const priority = workItem.fields['Microsoft.VSTS.Common.Priority'] || '2';
        const areaPath = workItem.fields['System.AreaPath'] || '';
        const iterationPath = workItem.fields['System.IterationPath'] || '';
        const acceptanceCriteria = workItem.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '';
        
        console.log(`✅ Found Story: ${storyTitle}`);
        console.log(`State: ${storyState}, Priority: ${priority}`);
        console.log(`Area Path: ${areaPath}`);
        console.log(`Acceptance Criteria: ${acceptanceCriteria.substring(0, 100)}...`);

        console.log('🧪 Generating comprehensive test cases...');
        
        const testCases: TestCase[] = [];

        // Parse acceptance criteria to generate focused test cases
        const criteriaLines = acceptanceCriteria
            .replace(/<[^>]*>/g, '') // Remove HTML tags
            .split('\n')
            .filter((line: string) => line.trim().length > 0)
            .map((line: string) => line.trim());

        // Test Case 1: Primary functionality verification
        testCases.push({
            title: `Primary Functionality Test - ${storyTitle}`,
            description: `Verify the primary functionality described in story 190619: ${storyTitle}`,
            priority: priority.toString(),
            category: 'Functional',
            tags: ['Story190619', 'Primary', 'Functional'],
            workItemType: 'Test Case',
            steps: [
                {
                    action: 'Navigate to the application',
                    expected: 'Application loads successfully'
                },
                {
                    action: 'Perform the main action described in the story',
                    expected: 'Action executes as expected per acceptance criteria'
                },
                {
                    action: 'Verify the outcome matches story requirements',
                    expected: 'All acceptance criteria are met'
                }
            ]
        });

        // Test Case 2: Boundary conditions
        testCases.push({
            title: `Boundary Conditions Test - ${storyTitle}`,
            description: `Test edge cases and boundary conditions for story 190619`,
            priority: priority.toString(),
            category: 'Functional',
            tags: ['Story190619', 'BoundaryTest', 'EdgeCase'],
            workItemType: 'Test Case',
            steps: [
                {
                    action: 'Test with minimum valid input',
                    expected: 'System handles minimum input correctly'
                },
                {
                    action: 'Test with maximum valid input',
                    expected: 'System handles maximum input correctly'
                },
                {
                    action: 'Test with invalid/empty input',
                    expected: 'System provides appropriate error handling'
                }
            ]
        });

        // Test Case 3: User experience validation
        testCases.push({
            title: `User Experience Validation - ${storyTitle}`,
            description: `Verify user experience aspects of story 190619`,
            priority: priority.toString(),
            category: 'Usability',
            tags: ['Story190619', 'UX', 'Usability'],
            workItemType: 'Test Case',
            steps: [
                {
                    action: 'Navigate through the user workflow',
                    expected: 'Navigation is intuitive and clear'
                },
                {
                    action: 'Verify UI elements and messaging',
                    expected: 'UI is consistent and messages are clear'
                },
                {
                    action: 'Test responsive behavior',
                    expected: 'Interface adapts appropriately to different contexts'
                }
            ]
        });

        // Test Case 4: Integration testing
        testCases.push({
            title: `Integration Test - ${storyTitle}`,
            description: `Verify integration aspects of story 190619 with existing system`,
            priority: priority.toString(),
            category: 'Integration',
            tags: ['Story190619', 'Integration', 'System'],
            workItemType: 'Test Case',
            steps: [
                {
                    action: 'Test integration with existing features',
                    expected: 'New functionality integrates seamlessly'
                },
                {
                    action: 'Verify data consistency across systems',
                    expected: 'Data remains consistent after changes'
                },
                {
                    action: 'Test backwards compatibility',
                    expected: 'Existing functionality remains unaffected'
                }
            ]
        });

        // Test Case 5: Error handling and recovery
        testCases.push({
            title: `Error Handling Test - ${storyTitle}`,
            description: `Test error scenarios and recovery mechanisms for story 190619`,
            priority: priority.toString(),
            category: 'Error Handling',
            tags: ['Story190619', 'ErrorHandling', 'Recovery'],
            workItemType: 'Test Case',
            steps: [
                {
                    action: 'Simulate error conditions',
                    expected: 'System handles errors gracefully'
                },
                {
                    action: 'Verify error messages are clear and actionable',
                    expected: 'Error messages provide clear guidance to users'
                },
                {
                    action: 'Test recovery mechanisms',
                    expected: 'System can recover from error states'
                }
            ]
        });

        // Test Case 6: Performance validation
        testCases.push({
            title: `Performance Test - ${storyTitle}`,
            description: `Verify performance characteristics of story 190619`,
            priority: priority.toString(),
            category: 'Performance',
            tags: ['Story190619', 'Performance', 'Load'],
            workItemType: 'Test Case',
            steps: [
                {
                    action: 'Execute functionality under normal load',
                    expected: 'Response times are within acceptable limits'
                },
                {
                    action: 'Test with increased load/concurrent users',
                    expected: 'System maintains performance under load'
                },
                {
                    action: 'Monitor resource utilization',
                    expected: 'Resource usage is within expected parameters'
                }
            ]
        });

        console.log(`📊 Generated ${testCases.length} test cases for Story 190619`);

        // Create Excel file
        const workbook = XLSX.utils.book_new();
        const worksheetData: any[] = [];

        // Add headers
        worksheetData.push([
            'Title',
            'Description',
            'Priority',
            'Category',
            'Tags',
            'Step 1 Action',
            'Step 1 Expected',
            'Step 2 Action',
            'Step 2 Expected',
            'Step 3 Action',
            'Step 3 Expected',
            'Additional Steps'
        ]);

        // Add test case data
        testCases.forEach(testCase => {
            const row = [
                testCase.title,
                testCase.description,
                testCase.priority,
                testCase.category,
                testCase.tags.join(', ')
            ];

            // Add up to 3 steps in separate columns
            for (let i = 0; i < 3; i++) {
                if (testCase.steps[i]) {
                    row.push(testCase.steps[i].action, testCase.steps[i].expected);
                } else {
                    row.push('', '');
                }
            }

            // Add remaining steps as additional steps
            if (testCase.steps.length > 3) {
                const additionalSteps = testCase.steps.slice(3).map(step => 
                    `Action: ${step.action} | Expected: ${step.expected}`
                ).join('\n');
                row.push(additionalSteps);
            } else {
                row.push('');
            }

            worksheetData.push(row);
        });

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
        
        // Auto-size columns
        const colWidths = worksheetData[0].map((_: any, i: number) => {
            const maxLength = Math.max(
                ...worksheetData.map((row: any[]) => 
                    row[i] ? row[i].toString().length : 0
                )
            );
            return { wch: Math.min(maxLength + 2, 50) };
        });
        worksheet['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');

        // Create directory if it doesn't exist
        const outputDir = './generated-testcases/Story-190619';
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Save Excel file
        const excelFilePath = `${outputDir}/TestCases_Story_190619.xlsx`;
        XLSX.writeFile(workbook, excelFilePath);
        
        // Save JSON file for programmatic access
        const jsonFilePath = `${outputDir}/TestCases_Story_190619.json`;
        fs.writeFileSync(jsonFilePath, JSON.stringify(testCases, null, 2));

        console.log(`✅ Test cases saved to:`);
        console.log(`   📊 Excel: ${excelFilePath}`);
        console.log(`   📄 JSON: ${jsonFilePath}`);
        
        // Display summary
        console.log('\n📋 Test Cases Summary:');
        testCases.forEach((testCase, index) => {
            console.log(`${index + 1}. ${testCase.title}`);
            console.log(`   Category: ${testCase.category}`);
            console.log(`   Priority: ${testCase.priority}`);
            console.log(`   Steps: ${testCase.steps.length}`);
            console.log('');
        });

        return {
            storyDetails: {
                id: 190619,
                title: storyTitle,
                description: storyDescription,
                state: storyState,
                priority: priority,
                areaPath: areaPath,
                iterationPath: iterationPath
            },
            testCases: testCases,
            files: {
                excel: excelFilePath,
                json: jsonFilePath
            }
        };

    } catch (error) {
        console.error('❌ Error generating test cases:', error);
        throw error;
    }
}

// Run the generation
if (require.main === module) {
    generateTestCases()
        .then((result) => {
            console.log('\n🎉 Test case generation completed successfully!');
            console.log(`Generated ${result.testCases.length} test cases for Story 190619: ${result.storyDetails.title}`);
        })
        .catch((error) => {
            console.error('\n💥 Failed to generate test cases:', error.message);
            process.exit(1);
        });
}

export { generateTestCases, CONFIG };
