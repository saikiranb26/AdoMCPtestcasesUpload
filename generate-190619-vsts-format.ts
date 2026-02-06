import * as XLSX from 'xlsx';
import * as fs from 'fs';

console.log('🚀 Generating Excel Test Cases for Story 190619 - Using Correct VSTS Template Format');

// Story 190619 details based on fetched data
const STORY_190619 = {
    id: 190619,
    title: "Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue",
    assignedTo: "Bolem Sai Kiran <bsaikiran@trintech.com>",
    state: "In Test",
    productRelease: "Cadency Edinburgh", 
    component: "Match Angular Client",
    automationStatus: "Planned",
    newPriority: "High",
    estimatedTestingTime: 4
};

// Test cases data in the EXACT VSTS template format
const testCasesData = [
    // Headers
    [
        'Title',
        'Step Action', 
        'Step Result',
        'Assigned to',
        'State',
        'Product Release ',
        'Component',
        'Automation Status',
        'New priority',
        'Estimated Manual testing time'
    ],
    
    // Test Case 1: Verify User Creation Without Certification Module Errors
    [
        '190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors',
        '', // Step Action (empty for title row)
        '', // Step Result (empty for title row)
        STORY_190619.assignedTo,
        STORY_190619.state,
        STORY_190619.productRelease,
        STORY_190619.component,
        STORY_190619.automationStatus,
        STORY_190619.newPriority,
        STORY_190619.estimatedTestingTime
    ],
    [
        '', // Title (empty for step rows)
        'Log into TDL as system administrator',
        'Successfully logged in as system administrator',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click sys admin drop down and select admin',
        'Navigated to users window successfully',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click New and enter required user criteria (username, email, role)',
        'User criteria form displays and accepts input without validation errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click Next to proceed to module selection',
        'Next button works without any errors or connection issues to Certification module',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Complete user creation process',
        'User is created successfully without "Not able to connect to Certification module" error',
        '', '', '', '', '', '', ''
    ],
    
    // Test Case 2: User Creation with Close Module Only
    [
        '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
        '',
        '',
        STORY_190619.assignedTo,
        STORY_190619.state,
        STORY_190619.productRelease,
        STORY_190619.component,
        STORY_190619.automationStatus,
        STORY_190619.newPriority,
        STORY_190619.estimatedTestingTime
    ],
    [
        '',
        'Log into TDL as system administrator',
        'Successfully logged in as system administrator',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Navigate to user management and click New user',
        'New user creation form displays properly',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Fill in required user details and proceed through steps',
        'Form accepts user details without validation errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify only Close and Trecs Match module options are available',
        'Only Close and Trecs Match modules are present, Certification module is not available',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Select Close module permissions and complete user creation',
        'User created successfully with Close module access only',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify user can login and access Close module',
        'New user can login and access Close functionality without errors',
        '', '', '', '', '', '', ''
    ],
    
    // Test Case 3: User Creation with Trecs Match Module Only
    [
        '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
        '',
        '',
        STORY_190619.assignedTo,
        STORY_190619.state,
        STORY_190619.productRelease,
        STORY_190619.component,
        STORY_190619.automationStatus,
        STORY_190619.newPriority,
        STORY_190619.estimatedTestingTime
    ],
    [
        '',
        'Log into TDL as system administrator',
        'Successfully logged in as system administrator',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Navigate to user management and click New user',
        'New user creation form displays properly',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Fill in required user details and proceed through steps',
        'Form accepts user details without validation errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Select Trecs Match module permissions for the user',
        'Trecs Match module permissions are assigned successfully',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Uncheck Disable Match Permissions checkbox if needed',
        'Match permissions are enabled for the user',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Complete user creation and save',
        'User created successfully with Trecs Match module access',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify user can login and access Trecs Data Library',
        'New user can login and land on Trecs Data Library Transactions search window',
        '', '', '', '', '', '', ''
    ],
    
    // Test Case 4: User Creation with Both Modules
    [
        '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
        '',
        '',
        STORY_190619.assignedTo,
        STORY_190619.state,
        STORY_190619.productRelease,
        STORY_190619.component,
        STORY_190619.automationStatus,
        'Medium', // Lower priority for combination test
        STORY_190619.estimatedTestingTime
    ],
    [
        '',
        'Log into TDL as system administrator',
        'Successfully logged in as system administrator',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Navigate to user management and click New user',
        'New user creation form displays properly',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Fill in required user details and proceed through steps',
        'Form accepts user details without validation errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify both Close and Trecs Match module options are available',
        'Both Close and Trecs Match modules are present for selection',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Select both Close and Trecs Match module permissions',
        'Both modules are assigned to the user successfully',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Complete user creation and login with new credentials',
        'User can login successfully and is prompted to change initial password',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify user has access to both Close and Trecs Match functionalities',
        'User can access both Close and Trecs Data Library features without errors',
        '', '', '', '', '', '', ''
    ],
    
    // Test Case 5: TDL Environment Configuration Test
    [
        '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
        '',
        '',
        STORY_190619.assignedTo,
        STORY_190619.state,
        STORY_190619.productRelease,
        STORY_190619.component,
        STORY_190619.automationStatus,
        'Medium',
        3 // Reduced time estimate for configuration test
    ],
    [
        '',
        'Log into TDL as system administrator',
        'Successfully logged in as system administrator',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Navigate to user management and click New user',
        'New user creation form displays properly',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Fill in required user details and proceed to module selection',
        'Form accepts input and navigates to module selection',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Attempt to proceed through user creation steps',
        'System should handle the absence of Certification module gracefully',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify no Certification module connection errors occur',
        'No "Not able to connect to Certification module" error is displayed',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Complete user creation if successful',
        'User creation process completes successfully in TDL environment',
        '', '', '', '', '', '', ''
    ]
];

console.log(`✅ Generated ${testCasesData.length - 1} rows (including ${(testCasesData.length - 1 - 5) / 5} test cases) for Story 190619`);

// Create workbook and worksheet using the exact data structure
const workbook = XLSX.utils.book_new();
const worksheet = XLSX.utils.aoa_to_sheet(testCasesData);

// Set column widths to match the template format
const columnWidths = [
    { wch: 80 },  // Title
    { wch: 80 },  // Step Action
    { wch: 80 },  // Step Result
    { wch: 30 },  // Assigned to
    { wch: 15 },  // State
    { wch: 25 },  // Product Release
    { wch: 25 },  // Component
    { wch: 20 },  // Automation Status
    { wch: 15 },  // New priority
    { wch: 15 }   // Estimated Manual testing time
];

worksheet['!cols'] = columnWidths;

XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

// Create output directory
const outputDir = './generated-testcases/Story-190619';
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// Save the Excel file in the correct VSTS template format
const fileName = `${outputDir}/Story-190619-VSTS-Template-${new Date().toISOString().slice(0, 10)}.xlsx`;
XLSX.writeFile(workbook, fileName);

console.log(`📊 Excel file created in VSTS template format: ${fileName}`);
console.log('');
console.log('📋 Test Case Summary (VSTS Template Format):');
console.log('- TC001: Basic user creation without Certification module errors (High Priority)');
console.log('- TC002: User creation with Close module only (High Priority)');
console.log('- TC003: User creation with Trecs Match module only (High Priority)');
console.log('- TC004: User creation with both Close and Trecs Match modules (Medium Priority)');
console.log('- TC005: TDL configuration handles missing Certification module gracefully (Medium Priority)');
console.log('');
console.log('✅ Format Details:');
console.log('- Follows exact VSTS template column structure');
console.log('- First row contains column headers');
console.log('- Each test case starts with a title row containing metadata');
console.log('- Subsequent rows contain step actions and expected results');
console.log('- Empty strings in metadata columns for step rows');
console.log('');
console.log('🎯 Ready for upload to Azure DevOps Test Plan!');