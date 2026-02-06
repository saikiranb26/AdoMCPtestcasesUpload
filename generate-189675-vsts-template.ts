import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';

// Bug 189675 details - based on the actual fetched data
const BUG_189675 = {
    id: 189675,
    title: "Landing on Users page shows both Active and Inactive users - Edinburgh",
    assignedTo: "Bolem Sai Kiran <bsaikiran@trintech.com>",
    state: "Active", 
    productRelease: "Cadency Edinburgh",
    component: "Close and Compliance",
    automationStatus: "Not Automated",
    newPriority: "High",
    estimatedTestingTime: 5
};

// Test cases following the EXACT VSTS template format (same as Story 190619)
const testCasesData = [
    // Test Case 1: Primary Active Filter Test
    [
        '189675 Verify Active Users Filter Shows Only Active Users on Initial Load - Edinburgh',
        '', // Step Action (empty for title row)
        '', // Step Result (empty for title row)  
        BUG_189675.assignedTo,
        BUG_189675.state,
        BUG_189675.productRelease,
        BUG_189675.component,
        BUG_189675.automationStatus,
        BUG_189675.newPriority,
        BUG_189675.estimatedTestingTime
    ],
    [
        '', // Title (empty for step rows)
        'Login to Cadency Edinburgh environment',
        'User successfully logs in to the application',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Navigate to Admin section',
        'Admin section is accessible and loads',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click on Users option in Admin menu',
        'Users page loads with filter options visible',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that Active filter is selected by default and only active users are displayed (should show 774 users, not 843)',
        'Active filter is selected and only active users are displayed without clicking Apply button',
        '', '', '', '', '', '', ''
    ],

    // Test Case 2: Apply Button Functionality Test
    [
        '189675 Verify Apply Button Filters Active Users Correctly - Edinburgh',
        '',
        '',
        BUG_189675.assignedTo,
        BUG_189675.state,
        BUG_189675.productRelease,
        BUG_189675.component,
        BUG_189675.automationStatus,
        BUG_189675.newPriority,
        3
    ],
    [
        '',
        'Navigate to Admin > Users page in Cadency Edinburgh',
        'Users page is displayed with filter options',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Ensure Active filter is selected and click Apply button',
        'Apply button is clicked successfully',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that user count changes from 843 to 774 (only active users displayed)',
        'Active users are filtered correctly showing 774 users instead of 843',
        '', '', '', '', '', '', ''
    ],

    // Test Case 3: Inactive Filter Test
    [
        '189675 Verify Inactive Users Filter Functionality - Edinburgh',
        '',
        '',
        BUG_189675.assignedTo,
        BUG_189675.state,
        BUG_189675.productRelease,
        BUG_189675.component,
        BUG_189675.automationStatus,
        "Medium",
        4
    ],
    [
        '',
        'Navigate to Admin > Users page in Cadency Edinburgh',
        'Users page is displayed with default Active filter',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Select Inactive filter option',
        'Inactive filter is selected',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click Apply button',
        'Apply button is clicked',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that only inactive users are displayed (should show 69 users: 843 total - 774 active = 69 inactive)',
        'Only inactive users are displayed with correct count',
        '', '', '', '', '', '', ''
    ],

    // Test Case 4: All Users Filter Test
    [
        '189675 Verify All Users Filter Shows Complete User List - Edinburgh',
        '',
        '',
        BUG_189675.assignedTo,
        BUG_189675.state,
        BUG_189675.productRelease,
        BUG_189675.component,
        BUG_189675.automationStatus,
        "Medium",
        3
    ],
    [
        '',
        'Navigate to Admin > Users page in Cadency Edinburgh',
        'Users page is displayed with Active filter selected by default',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Select All filter option',
        'All filter option is selected',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Click Apply button',
        'Apply button is clicked successfully',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify that all users are displayed (should show 843 total users including active and inactive)',
        'All users are displayed showing complete list of 843 users',
        '', '', '', '', '', '', ''
    ],

    // Test Case 5: Status Consistency Test
    [
        '189675 Verify User Status Display Consistency Across Filters - Edinburgh',
        '',
        '',
        BUG_189675.assignedTo,
        BUG_189675.state,
        BUG_189675.productRelease,
        BUG_189675.component,
        BUG_189675.automationStatus,
        "Medium",
        6
    ],
    [
        '',
        'Navigate to Admin > Users page in Cadency Edinburgh',
        'Users page is displayed',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'With Active filter, verify all displayed users have Active status indicators',
        'All users shown have Active status consistently displayed',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Switch to Inactive filter and click Apply',
        'Inactive filter is applied',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify all displayed users have Inactive status indicators',
        'All users shown have Inactive status consistently displayed',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Switch to All filter and click Apply',
        'All filter is applied',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify users are displayed with correct Active/Inactive status indicators matching their actual status',
        'User status indicators are accurate and consistent with user actual status',
        '', '', '', '', '', '', ''
    ]
];

function generateExactTemplateFormat(): string {
    console.log('📊 Creating Excel workbook with exact VSTS template format...');
    
    const workbook = XLSX.utils.book_new();
    
    // Create headers exactly as in the VSTS template (same as Story 190619)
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
    
    // Set column widths to match the template (same as Story 190619)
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
    const dir = './generated-testcases/Bug-189675';
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    // Save file with template format naming (same pattern as Story 190619)
    const fileName = `TestCases_189675_VSTS_Template_Format.xlsx`;
    const filePath = path.join(dir, fileName);
    
    XLSX.writeFile(workbook, filePath);
    
    return filePath;
}

function displaySummary() {
    console.log('🎯 TEST CASES GENERATED USING EXACT VSTS TEMPLATE FORMAT');
    console.log('========================================================\n');
    
    console.log(`📋 Bug: ${BUG_189675.title}`);
    console.log(`🏷️  Bug ID: ${BUG_189675.id}`);
    console.log(`👤 Assigned To: ${BUG_189675.assignedTo}`);
    console.log(`🎯 Focus: User Admin filtering shows both Active and Inactive users initially\n`);
    
    console.log('📊 Test Cases Generated:');
    console.log('1. Verify Active Users Filter Shows Only Active Users on Initial Load - Edinburgh');
    console.log('2. Verify Apply Button Filters Active Users Correctly - Edinburgh'); 
    console.log('3. Verify Inactive Users Filter Functionality - Edinburgh');
    console.log('4. Verify All Users Filter Shows Complete User List - Edinburgh');
    console.log('5. Verify User Status Display Consistency Across Filters - Edinburgh');
    
    console.log('\n🔧 Template Format Compliance:');
    console.log('✓ Exact header structure from VSTS Template format (same as Story 190619)');
    console.log('✓ Title row followed by step rows format');
    console.log('✓ Empty cells in step rows where required');
    console.log('✓ Proper field values (High/Medium priority, Not Automated, etc.)');
    console.log('✓ Bug-specific content focused on User Admin filtering issue');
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

export { testCasesData, generateExactTemplateFormat, BUG_189675 };