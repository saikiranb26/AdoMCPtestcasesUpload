import * as azdev from 'azure-devops-node-api';
import * as WorkItemTrackingApi from 'azure-devops-node-api/WorkItemTrackingApi';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project
};

interface TestCaseRow {
    'Title': string;
    'Step Action': string;
    'Step Result': string;
    'Priority': number | string;
    'Component': string;
    'Product Release': string;
    'Area Path': string;
    'Iteration Path': string;
    'Description': string;
}

async function fetchStoryDetails(storyId: number) {
    try {
        console.log(`🔗 Connecting to Azure DevOps to fetch Story ${storyId}...`);
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        const witApi = await connection.getWorkItemTrackingApi();

        console.log(`📖 Fetching Story ${storyId}...`);
        const workItem = await witApi.getWorkItem(storyId, undefined, undefined, undefined, CONFIG.project);
        
        if (!workItem || !workItem.fields) {
            throw new Error(`Story ${storyId} not found`);
        }

        return {
            title: workItem.fields['System.Title'] || '',
            description: workItem.fields['System.Description'] || '',
            acceptanceCriteria: workItem.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '',
            state: workItem.fields['System.State'] || '',
            priority: workItem.fields['Microsoft.VSTS.Common.Priority'] || 2,
            areaPath: workItem.fields['System.AreaPath'] || 'Cadency',
            iterationPath: workItem.fields['System.IterationPath'] || 'Cadency\\Sprint 88',
            tags: workItem.fields['System.Tags'] || '',
            assignedTo: workItem.fields['System.AssignedTo']?.displayName || '',
            createdBy: workItem.fields['System.CreatedBy']?.displayName || '',
            workItemType: workItem.fields['System.WorkItemType'] || 'User Story'
        };
    } catch (error) {
        console.warn(`⚠️ Could not fetch story details: ${error}`);
        // Return default values if story can't be fetched
        return {
            title: 'Story 190619 - [Title to be updated]',
            description: 'Story description to be updated after fetching from Azure DevOps',
            acceptanceCriteria: 'Acceptance criteria to be updated',
            state: 'Active',
            priority: 2,
            areaPath: 'Cadency',
            iterationPath: 'Cadency\\Sprint 88',
            tags: 'Story190619',
            assignedTo: '',
            createdBy: '',
            workItemType: 'User Story'
        };
    }
}

function generateTestCasesInProperFormat(storyDetails: any): TestCaseRow[] {
    console.log(`🧪 Generating test cases for: ${storyDetails.title}`);
    
    const testCases: TestCaseRow[] = [];
    const storyId = '190619';
    const baseTitle = `${storyId} - ${storyDetails.title}`;

    // Test Case 1: Primary Functionality Test
    const functionalTestSteps = [
        {
            action: '1. Navigate to the application and access the feature described in Story 190619',
            result: 'Application loads successfully and feature is accessible'
        },
        {
            action: '2. Execute the primary functionality as described in the user story',
            result: 'Primary functionality works as expected according to acceptance criteria'
        },
        {
            action: '3. Verify all acceptance criteria are met',
            result: 'All acceptance criteria are satisfied and validated'
        },
        {
            action: '4. Confirm the expected outcome matches the story requirements',
            result: 'Expected outcome is achieved and matches story requirements'
        }
    ];

    functionalTestSteps.forEach((step, index) => {
        testCases.push({
            'Title': `${baseTitle} - Primary Functionality Verification`,
            'Step Action': step.action,
            'Step Result': step.result,
            'Priority': index === 0 ? storyDetails.priority : '',
            'Component': index === 0 ? 'Functional' : '',
            'Product Release': index === 0 ? 'Cadency Dallas' : '',
            'Area Path': index === 0 ? storyDetails.areaPath : '',
            'Iteration Path': index === 0 ? storyDetails.iterationPath : '',
            'Description': index === 0 ? `Verify the primary functionality described in Story ${storyId}. ${storyDetails.description.substring(0, 200)}...` : ''
        });
    });

    // Test Case 2: Boundary Conditions Test
    const boundaryTestSteps = [
        {
            action: '1. Test with minimum valid input values',
            result: 'System handles minimum input correctly without errors'
        },
        {
            action: '2. Test with maximum valid input values',
            result: 'System handles maximum input correctly without performance issues'
        },
        {
            action: '3. Test with invalid or empty input values',
            result: 'System provides appropriate error messages and validation'
        },
        {
            action: '4. Verify boundary condition handling meets requirements',
            result: 'All boundary conditions are handled properly as per specifications'
        }
    ];

    boundaryTestSteps.forEach((step, index) => {
        testCases.push({
            'Title': `${baseTitle} - Boundary Conditions Test`,
            'Step Action': step.action,
            'Step Result': step.result,
            'Priority': index === 0 ? storyDetails.priority : '',
            'Component': index === 0 ? 'Functional' : '',
            'Product Release': index === 0 ? 'Cadency Dallas' : '',
            'Area Path': index === 0 ? storyDetails.areaPath : '',
            'Iteration Path': index === 0 ? storyDetails.iterationPath : '',
            'Description': index === 0 ? `Test boundary conditions and edge cases for Story ${storyId}.` : ''
        });
    });

    // Test Case 3: Integration Test
    const integrationTestSteps = [
        {
            action: '1. Verify integration with existing system components',
            result: 'New functionality integrates seamlessly with existing features'
        },
        {
            action: '2. Test data consistency across integrated systems',
            result: 'Data remains consistent and accurate across all integrated systems'
        },
        {
            action: '3. Validate backward compatibility with existing functionality',
            result: 'Existing functionality continues to work without disruption'
        },
        {
            action: '4. Confirm end-to-end workflow operates correctly',
            result: 'Complete workflow functions properly from start to finish'
        }
    ];

    integrationTestSteps.forEach((step, index) => {
        testCases.push({
            'Title': `${baseTitle} - Integration Test`,
            'Step Action': step.action,
            'Step Result': step.result,
            'Priority': index === 0 ? storyDetails.priority : '',
            'Component': index === 0 ? 'Integration' : '',
            'Product Release': index === 0 ? 'Cadency Dallas' : '',
            'Area Path': index === 0 ? storyDetails.areaPath : '',
            'Iteration Path': index === 0 ? storyDetails.iterationPath : '',
            'Description': index === 0 ? `Verify integration aspects of Story ${storyId} with existing system components.` : ''
        });
    });

    // Test Case 4: User Experience Test
    const uxTestSteps = [
        {
            action: '1. Navigate through the user interface workflow',
            result: 'Navigation is intuitive and user-friendly'
        },
        {
            action: '2. Verify UI elements, labels, and messaging are clear',
            result: 'All UI elements are properly labeled and messages are clear'
        },
        {
            action: '3. Test responsive design and accessibility features',
            result: 'Interface is responsive and meets accessibility standards'
        },
        {
            action: '4. Validate overall user experience meets design requirements',
            result: 'User experience is optimal and meets all design specifications'
        }
    ];

    uxTestSteps.forEach((step, index) => {
        testCases.push({
            'Title': `${baseTitle} - User Experience Test`,
            'Step Action': step.action,
            'Step Result': step.result,
            'Priority': index === 0 ? storyDetails.priority : '',
            'Component': index === 0 ? 'Usability' : '',
            'Product Release': index === 0 ? 'Cadency Dallas' : '',
            'Area Path': index === 0 ? storyDetails.areaPath : '',
            'Iteration Path': index === 0 ? storyDetails.iterationPath : '',
            'Description': index === 0 ? `Verify user experience aspects of Story ${storyId}.` : ''
        });
    });

    // Test Case 5: Error Handling Test
    const errorTestSteps = [
        {
            action: '1. Simulate various error conditions and exceptions',
            result: 'System handles errors gracefully without crashing'
        },
        {
            action: '2. Verify error messages are clear and actionable',
            result: 'Error messages provide clear guidance to users'
        },
        {
            action: '3. Test system recovery mechanisms',
            result: 'System can recover from error states appropriately'
        },
        {
            action: '4. Validate logging and error reporting functionality',
            result: 'Errors are properly logged and reported for troubleshooting'
        }
    ];

    errorTestSteps.forEach((step, index) => {
        testCases.push({
            'Title': `${baseTitle} - Error Handling Test`,
            'Step Action': step.action,
            'Step Result': step.result,
            'Priority': index === 0 ? storyDetails.priority : '',
            'Component': index === 0 ? 'Error Handling' : '',
            'Product Release': index === 0 ? 'Cadency Dallas' : '',
            'Area Path': index === 0 ? storyDetails.areaPath : '',
            'Iteration Path': index === 0 ? storyDetails.iterationPath : '',
            'Description': index === 0 ? `Test error scenarios and recovery mechanisms for Story ${storyId}.` : ''
        });
    });

    // Test Case 6: Security Test
    const securityTestSteps = [
        {
            action: '1. Test access controls and authorization',
            result: 'Only authorized users can access the functionality'
        },
        {
            action: '2. Verify input validation and sanitization',
            result: 'All inputs are properly validated and sanitized'
        },
        {
            action: '3. Test for potential security vulnerabilities',
            result: 'No security vulnerabilities are identified'
        },
        {
            action: '4. Confirm data protection and privacy compliance',
            result: 'Data is protected and privacy requirements are met'
        }
    ];

    securityTestSteps.forEach((step, index) => {
        testCases.push({
            'Title': `${baseTitle} - Security Test`,
            'Step Action': step.action,
            'Step Result': step.result,
            'Priority': index === 0 ? 1 : '',
            'Component': index === 0 ? 'Security' : '',
            'Product Release': index === 0 ? 'Cadency Dallas' : '',
            'Area Path': index === 0 ? storyDetails.areaPath : '',
            'Iteration Path': index === 0 ? storyDetails.iterationPath : '',
            'Description': index === 0 ? `Verify security aspects of Story ${storyId}.` : ''
        });
    });

    return testCases;
}

async function generateExcelFile() {
    try {
        console.log('🚀 Starting test case generation for Story 190619 in proper format...');
        
        // Fetch story details
        const storyDetails = await fetchStoryDetails(190619);
        console.log(`✅ Story Details: ${storyDetails.title}`);
        console.log(`   State: ${storyDetails.state}`);
        console.log(`   Priority: ${storyDetails.priority}`);
        console.log(`   Area Path: ${storyDetails.areaPath}`);
        console.log(`   Iteration: ${storyDetails.iterationPath}`);

        // Generate test cases in proper format
        const testCases = generateTestCasesInProperFormat(storyDetails);
        console.log(`📊 Generated ${testCases.length} test steps for Story 190619`);

        // Create Excel workbook
        const workbook = XLSX.utils.book_new();
        const worksheet = XLSX.utils.json_to_sheet(testCases);

        // Auto-size columns
        const colWidths = [
            { wch: 80 },  // Title
            { wch: 100 }, // Step Action
            { wch: 80 },  // Step Result
            { wch: 10 },  // Priority
            { wch: 15 },  // Component
            { wch: 20 },  // Product Release
            { wch: 15 },  // Area Path
            { wch: 20 },  // Iteration Path
            { wch: 150 }  // Description
        ];
        worksheet['!cols'] = colWidths;

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');

        // Create output directory
        const outputDir = './generated-testcases/Story-190619';
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // Save files
        const excelFilePath = `${outputDir}/TestCases_Story_190619_Proper_Format.xlsx`;
        XLSX.writeFile(workbook, excelFilePath);

        const jsonFilePath = `${outputDir}/TestCases_Story_190619_Proper_Format.json`;
        fs.writeFileSync(jsonFilePath, JSON.stringify(testCases, null, 2));

        console.log(`✅ Test cases saved in proper format:`);
        console.log(`   📊 Excel: ${excelFilePath}`);
        console.log(`   📄 JSON: ${jsonFilePath}`);

        // Display summary
        console.log('\n📋 Test Cases Summary (Proper Format):');
        const uniqueTitles = [...new Set(testCases.map(tc => tc.Title))];
        uniqueTitles.forEach((title, index) => {
            const steps = testCases.filter(tc => tc.Title === title);
            console.log(`${index + 1}. ${title}`);
            console.log(`   Steps: ${steps.length}`);
            const firstStep = steps[0];
            if (firstStep.Component) console.log(`   Component: ${firstStep.Component}`);
            if (firstStep.Priority) console.log(`   Priority: ${firstStep.Priority}`);
            console.log('');
        });

        return {
            storyDetails,
            testCases,
            files: {
                excel: excelFilePath,
                json: jsonFilePath
            },
            summary: {
                totalSteps: testCases.length,
                testCaseCount: uniqueTitles.length
            }
        };

    } catch (error) {
        console.error('❌ Error generating test cases:', error);
        throw error;
    }
}

// Run the generation
if (require.main === module) {
    generateExcelFile()
        .then((result) => {
            console.log('\n🎉 Test case generation completed successfully!');
            console.log(`Generated ${result.summary.testCaseCount} test cases with ${result.summary.totalSteps} total steps for Story 190619`);
            console.log(`Story: ${result.storyDetails.title}`);
        })
        .catch((error) => {
            console.error('\n💥 Failed to generate test cases:', error.message);
            process.exit(1);
        });
}

export { generateExcelFile, fetchStoryDetails, generateTestCasesInProperFormat };
