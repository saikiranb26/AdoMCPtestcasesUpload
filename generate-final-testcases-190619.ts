import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as XLSX from 'xlsx';

dotenv.config();

// Story details we fetched earlier
const STORY_DETAILS = {
    id: 190619,
    title: 'Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue',
    description: 'Unable to create a new user in TDL Dallas version',
    acceptanceCriteria: 'In TDL env a new User should be created without any error. Note: TDL will not have Certification, just Close and Trecs (Match)',
    state: 'In Test',
    priority: 3,
    areaPath: 'Cadency\\Match',
    iterationPath: 'Cadency\\Sprint 91'
};

interface TestCaseStep {
    action: string;
    expectedResult: string;
}

interface TestCaseDefinition {
    title: string;
    description: string;
    priority: number;
    steps: TestCaseStep[];
    areaPath: string;
    iterationPath: string;
}

function generateTestCases(): TestCaseDefinition[] {
    const testCases: TestCaseDefinition[] = [];
    const storyId = STORY_DETAILS.id;
    const storyTitle = STORY_DETAILS.title;

    // Test Case 1: Primary User Creation Test
    testCases.push({
        title: `${storyId} - Verify User Creation in TDL Edinburgh Environment`,
        description: `Verify that new users can be created successfully in the TDL Edinburgh environment without any errors. This test addresses the deploy/config issue mentioned in story ${storyId}.`,
        priority: STORY_DETAILS.priority,
        areaPath: STORY_DETAILS.areaPath,
        iterationPath: STORY_DETAILS.iterationPath,
        steps: [
            {
                action: 'Navigate to the TDL Edinburgh environment user management interface',
                expectedResult: 'User management interface loads successfully and is accessible'
            },
            {
                action: 'Click on "Create New User" button or option',
                expectedResult: 'New user creation form is displayed'
            },
            {
                action: 'Fill in required user details (username, email, role, etc.)',
                expectedResult: 'Form fields accept the input without validation errors'
            },
            {
                action: 'Submit the user creation request',
                expectedResult: 'User is created successfully without any errors and confirmation message is displayed'
            },
            {
                action: 'Verify the new user appears in the user list',
                expectedResult: 'New user is visible in the user management list with correct details'
            }
        ]
    });

    // Test Case 2: User Creation with Close and Trecs (Match) Only
    testCases.push({
        title: `${storyId} - Verify User Creation with Close and Trecs (Match) Only`,
        description: `Verify that user creation works correctly in TDL environment which only has Close and Trecs (Match) modules, without Certification.`,
        priority: STORY_DETAILS.priority,
        areaPath: STORY_DETAILS.areaPath,
        iterationPath: STORY_DETAILS.iterationPath,
        steps: [
            {
                action: 'Access the TDL Edinburgh environment',
                expectedResult: 'TDL environment loads with only Close and Trecs (Match) modules visible'
            },
            {
                action: 'Navigate to user creation functionality',
                expectedResult: 'User creation interface is available and accessible'
            },
            {
                action: 'Create a new user and assign Close module permissions',
                expectedResult: 'User is created with Close module access successfully'
            },
            {
                action: 'Create a new user and assign Trecs (Match) module permissions',
                expectedResult: 'User is created with Trecs (Match) module access successfully'
            },
            {
                action: 'Verify that Certification module is not available for assignment',
                expectedResult: 'Certification module is not present in the permission options'
            }
        ]
    });

    // Test Case 3: Error Handling and Validation
    testCases.push({
        title: `${storyId} - Error Handling During User Creation`,
        description: `Test error handling scenarios during user creation to ensure appropriate error messages are displayed and system remains stable.`,
        priority: STORY_DETAILS.priority,
        areaPath: STORY_DETAILS.areaPath,
        iterationPath: STORY_DETAILS.iterationPath,
        steps: [
            {
                action: 'Attempt to create a user with invalid email format',
                expectedResult: 'Appropriate validation error message is displayed'
            },
            {
                action: 'Attempt to create a user with duplicate username',
                expectedResult: 'Duplicate username error is handled gracefully with clear message'
            },
            {
                action: 'Submit user creation form with required fields empty',
                expectedResult: 'Required field validation errors are displayed clearly'
            },
            {
                action: 'Test user creation under network connectivity issues',
                expectedResult: 'System handles network issues gracefully with appropriate timeout and error messages'
            }
        ]
    });

    // Test Case 4: Configuration Verification
    testCases.push({
        title: `${storyId} - Verify TDL Edinburgh Environment Configuration`,
        description: `Verify that the TDL Edinburgh environment is properly configured for user creation and has the correct modules enabled.`,
        priority: STORY_DETAILS.priority,
        areaPath: STORY_DETAILS.areaPath,
        iterationPath: STORY_DETAILS.iterationPath,
        steps: [
            {
                action: 'Log into TDL Edinburgh environment as administrator',
                expectedResult: 'Successfully logged in with admin privileges'
            },
            {
                action: 'Verify that Close module is properly configured and available',
                expectedResult: 'Close module is active and properly configured'
            },
            {
                action: 'Verify that Trecs (Match) module is properly configured and available',
                expectedResult: 'Trecs (Match) module is active and properly configured'
            },
            {
                action: 'Confirm that Certification module is not present or disabled',
                expectedResult: 'Certification module is not available in the environment'
            },
            {
                action: 'Check system logs for any configuration errors',
                expectedResult: 'No configuration errors present in system logs'
            }
        ]
    });

    return testCases;
}

function generateExcelFile(testCases: TestCaseDefinition[]): void {
    console.log('📊 Generating Excel file with test cases...');
    
    const excelData: any[] = [];
    
    testCases.forEach(testCase => {
        testCase.steps.forEach((step, stepIndex) => {
            excelData.push({
                'Title': testCase.title,
                'Step Action': `${stepIndex + 1}. ${step.action}`,
                'Step Result': step.expectedResult,
                'Priority': stepIndex === 0 ? testCase.priority : '',
                'Component': stepIndex === 0 ? 'Functional' : '',
                'Product Release': stepIndex === 0 ? 'Cadency TDL' : '',
                'Area Path': stepIndex === 0 ? testCase.areaPath : '',
                'Iteration Path': stepIndex === 0 ? testCase.iterationPath : '',
                'Description': stepIndex === 0 ? testCase.description : ''
            });
        });
        
        // Add separator row between test cases
        if (testCase !== testCases[testCases.length - 1]) {
            excelData.push({
                'Title': '',
                'Step Action': '',
                'Step Result': '',
                'Priority': '',
                'Component': '',
                'Product Release': '',
                'Area Path': '',
                'Iteration Path': '',
                'Description': ''
            });
        }
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Set column widths
    ws['!cols'] = [
        { wch: 50 }, // Title
        { wch: 60 }, // Step Action
        { wch: 50 }, // Step Result
        { wch: 10 }, // Priority
        { wch: 15 }, // Component
        { wch: 15 }, // Product Release
        { wch: 20 }, // Area Path
        { wch: 20 }, // Iteration Path
        { wch: 80 }  // Description
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Test Cases');
    
    // Create directory if it doesn't exist
    const dir = './generated-testcases/Story-190619';
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    const fileName = `${dir}/TestCases_Story_190619_Final.xlsx`;
    XLSX.writeFile(wb, fileName);
    
    console.log(`✅ Excel file created: ${fileName}`);
}

async function main() {
    try {
        console.log('🚀 Starting comprehensive test case generation for Story 190619...');
        console.log(`📋 Story: ${STORY_DETAILS.title}`);
        console.log(`🎯 Acceptance Criteria: ${STORY_DETAILS.acceptanceCriteria}`);
        
        const testCases = generateTestCases();
        
        console.log(`\n🧪 Generated ${testCases.length} test cases:`);
        testCases.forEach((tc, index) => {
            console.log(`${index + 1}. ${tc.title} (${tc.steps.length} steps)`);
        });
        
        generateExcelFile(testCases);
        
        // Save as JSON as well
        const jsonDir = './generated-testcases/Story-190619';
        const jsonFileName = `${jsonDir}/TestCases_Story_190619_Final.json`;
        fs.writeFileSync(jsonFileName, JSON.stringify(testCases, null, 2));
        console.log(`✅ JSON file created: ${jsonFileName}`);
        
        console.log('\n🎉 Test case generation completed successfully!');
        console.log('\nNext steps:');
        console.log('1. Review the generated Excel file');
        console.log('2. Upload test cases to Azure DevOps');
        console.log('3. Add test cases to test suite 186925');
        
        return testCases;
        
    } catch (error) {
        console.error('❌ Error generating test cases:', error);
        throw error;
    }
}

if (require.main === module) {
    main().catch(console.error);
}

export { generateTestCases, generateExcelFile, STORY_DETAILS };