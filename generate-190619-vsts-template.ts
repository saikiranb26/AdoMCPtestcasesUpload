import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';

// Story 190619 details - based on the actual fetched data
const STORY_190619 = {
    id: 190619,
    title: "Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue",
    assignedTo: "Bolem Sai Kiran <bsaikiran@trintech.com>",
    state: "In Test", // Current state from Azure DevOps
    productRelease: "Cadency TDL", // TDL environment release
    component: "User Management", // Based on story content - user creation
    automationStatus: "Planned",
    newPriority: "High", // High priority due to environment config issues
    estimatedTestingTime: 4
};

// Test cases following the EXACT template format (same as VSTS template)
const testCasesData = [
    // Test Case 1: Primary User Creation Test
    [
        '190619 Verify User Creation in TDL Edinburgh Environment Works Successfully',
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
        'Navigate to the TDL Edinburgh environment user management interface',
        'User management interface loads successfully and is accessible',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click on "Create New User" button or option',
        'New user creation form is displayed without any errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Fill in required user details (username, email, role, etc.)',
        'Form fields accept the input without validation errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Submit the user creation request',
        'User is created successfully without any deploy/config errors and confirmation message is displayed',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify the new user appears in the user list',
        'New user is visible in the user management list with correct details',
        '', '', '', '', '', '', ''
    ],

    // Test Case 2: Verify TDL Environment Configuration
    [
        '190619 Verify TDL Environment Configuration for User Management',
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
        'Log into TDL Edinburgh environment as administrator',
        'Successfully logged in with admin privileges without config errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that Close module is properly configured and available',
        'Close module is active and properly configured for new users',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that Trecs (Match) module is properly configured and available',
        'Trecs (Match) module is active and properly configured for new users',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Confirm that Certification module is not present as per TDL specs',
        'Certification module is not available in the environment as expected',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Check system logs for any deploy/configuration errors',
        'No deployment or configuration errors present in system logs',
        '', '', '', '', '', '', ''
    ],

    // Test Case 3: User Creation with Close and Trecs Modules Only
    [
        '190619 Verify User Creation with Close and Trecs (Match) Modules Only',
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
        'Access the TDL Edinburgh environment user creation form',
        'User creation form loads with available module options',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Create a new user and assign Close module permissions',
        'User is created with Close module access successfully without errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Create a new user and assign Trecs (Match) module permissions',
        'User is created with Trecs (Match) module access successfully without errors',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that only Close and Trecs (Match) modules are available for assignment',
        'Only Close and Trecs (Match) options are present, Certification is not available',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Test user login with assigned module permissions',
        'Created users can login and access their assigned modules without config issues',
        '', '', '', '', '', '', ''
    ],

    // Test Case 4: Error Handling and Deploy/Config Issue Resolution
    [
        '190619 Verify Error Handling During User Creation and Config Issue Resolution',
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
        'Attempt user creation during potential deployment config issues',
        'System handles deployment config issues gracefully with appropriate error messages',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify system provides clear error messages for any config issues',
        'Error messages clearly indicate the nature of deploy/config problems',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Test user creation retry after resolving any config issues',
        'User creation succeeds after deployment/configuration issues are resolved',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify system stability during config issue resolution',
        'System remains stable and other functions continue working during config fixes',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Confirm all created users function properly after config resolution',
        'Previously created and new users all function correctly after config fixes',
        '', '', '', '', '', '', ''
    ]
];

function generateExactTemplateFormat(): string {
    console.log('📊 Creating Excel workbook with exact VSTS template format...');
    
    const workbook = XLSX.utils.book_new();
    
    // Create headers exactly as in the VSTS template
    const headers = [
        'Title',
        'Step Action', 
        'Step Result',
        'Assigned To',
        'State',
        'Product Release',
        'Component',
        'Automation Status',
        'New priority',
        'Estimated Manual testing time'
    ];
    
    // Combine headers with data
    const allData = [headers, ...testCasesData];
    
    const worksheet = XLSX.utils.aoa_to_sheet(allData);
    
    // Set column widths to match the template
    worksheet['!cols'] = [
        { width: 80 },  // Title
        { width: 60 },  // Step Action
        { width: 60 },  // Step Result
        { width: 25 },  // Assigned To
        { width: 12 },  // State
        { width: 20 },  // Product Release
        { width: 25 },  // Component
        { width: 18 },  // Automation Status
        { width: 15 },  // New priority
        { width: 25 }   // Estimated Manual testing time
    ];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    
    // Create directory if it doesn't exist
    const dir = './generated-testcases/Story-190619';
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    // Save file with template format naming
    const fileName = `TestCases_190619_VSTS_Template_Format.xlsx`;
    const filePath = path.join(dir, fileName);
    
    XLSX.writeFile(workbook, filePath);
    
    return filePath;
}

function displaySummary() {
    console.log('🎯 TEST CASES GENERATED USING EXACT VSTS TEMPLATE FORMAT');
    console.log('========================================================\n');
    
    console.log(`📋 Story: ${STORY_190619.title}`);
    console.log(`🏷️  Story ID: ${STORY_190619.id}`);
    console.log(`👤 Assigned To: ${STORY_190619.assignedTo}`);
    console.log(`🎯 Focus: TDL Edinburgh environment user creation deploy/config issues\n`);
    
    console.log('📊 Test Cases Generated:');
    console.log('1. Verify User Creation in TDL Edinburgh Environment Works Successfully');
    console.log('2. Verify TDL Environment Configuration for User Management'); 
    console.log('3. Verify User Creation with Close and Trecs (Match) Modules Only');
    console.log('4. Verify Error Handling During User Creation and Config Issue Resolution');
    
    console.log('\n🔧 Template Format Compliance:');
    console.log('✓ Exact header structure from VSTS Template format');
    console.log('✓ Title row followed by step rows format');
    console.log('✓ Empty cells in step rows where required');
    console.log('✓ Proper field values (High priority, Planned automation, etc.)');
    console.log('✓ Story-specific content focused on TDL environment user creation');
}

function run() {
    displaySummary();
    
    console.log('\n📄 Creating Excel file using exact VSTS template format...');
    const filePath = generateExactTemplateFormat();
    
    console.log(`\n✅ EXACT VSTS TEMPLATE Excel file generated: ${path.basename(filePath)}`);
    console.log(`📁 Full path: ${filePath}`);
    console.log('\n📋 Ready for direct upload to Azure DevOps!');
    
    return filePath;
}

// Execute
if (require.main === module) {
    run();
}

export { testCasesData, generateExactTemplateFormat, STORY_190619 };