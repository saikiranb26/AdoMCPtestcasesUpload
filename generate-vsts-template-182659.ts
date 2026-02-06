import * as XLSX from 'xlsx';
import * as path from 'path';

// Story 182659 details - dynamically derived from story content
const STORY_182659 = {
    id: 182659,
    title: "B - Truist - Check Reconciliation Report — Totals Columns Alignment Mismatches (T-Recs vs. Match Output)",
    assignedTo: "Bolem Sai Kiran <bsaikiran@trintech.com>",
    state: "Design", // Current state from Azure DevOps
    productRelease: "Cadency Dallas", // Current release
    component: "Match", // Derived from story - it's about reconciliation/matching reports
    automationStatus: "Planned",
    newPriority: "High", // High priority due to alignment issues affecting user experience
    estimatedTestingTime: 5
};

// Test cases following the EXACT template format
const testCasesData = [
    // Test Case 1
    [
        '182659 Verify totals columns alignment between T-Recs and Match Output in Check Reconciliation Report',
        '', // Step Action (empty for title row)
        '', // Step Result (empty for title row)  
        STORY_182659.assignedTo,
        STORY_182659.state,
        STORY_182659.productRelease,
        STORY_182659.component,
        STORY_182659.automationStatus,
        STORY_182659.newPriority,
        STORY_182659.estimatedTestingTime
    ],
    [
        '', // Title (empty for step rows)
        'Login to Cadency application and navigate to Check Reconciliation Report',
        'User successfully accesses Check Reconciliation Report page',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Generate reconciliation report for Truist with T-Recs and Match Output data',
        'Report displays both T-Recs and Match Output sections with data',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify totals columns in T-Recs section are properly aligned',
        'T-Recs totals columns display with correct alignment and formatting',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify totals columns in Match Output section align with T-Recs columns',
        'Match Output totals columns are properly aligned with corresponding T-Recs columns',
        '', '', '', '', '', '', ''
    ],

    // Test Case 2
    [
        '182659 Verify column headers consistency between T-Recs and Match Output sections',
        '',
        '',
        STORY_182659.assignedTo,
        STORY_182659.state,
        STORY_182659.productRelease,
        STORY_182659.component,
        STORY_182659.automationStatus,
        STORY_182659.newPriority,
        STORY_182659.estimatedTestingTime
    ],
    [
        '',
        'Access Check Reconciliation Report and generate report with Truist data',
        'Report is generated successfully with T-Recs and Match Output data',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Examine column headers in T-Recs section for proper labeling',
        'T-Recs section displays clear and properly labeled column headers',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Examine column headers in Match Output section for consistency',
        'Match Output section headers match and align with T-Recs headers',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify no missing or misaligned headers between sections',
        'All headers are present and properly aligned with no mismatches',
        '', '', '', '', '', '', ''
    ],

    // Test Case 3
    [
        '182659 Verify totals calculations accuracy between T-Recs and Match Output',
        '',
        '',
        STORY_182659.assignedTo,
        STORY_182659.state,
        STORY_182659.productRelease,
        STORY_182659.component,
        STORY_182659.automationStatus,
        STORY_182659.newPriority,
        STORY_182659.estimatedTestingTime
    ],
    [
        '',
        'Generate Check Reconciliation Report with known test data for Truist',
        'Report is generated with predefined test data for validation',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify T-Recs totals calculations are mathematically correct',
        'T-Recs totals match expected calculated values',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify Match Output totals calculations are mathematically correct', 
        'Match Output totals match expected calculated values',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Compare totals between T-Recs and Match Output for consistency',
        'Totals are consistent and properly aligned between both sections',
        '', '', '', '', '', '', ''
    ],

    // Test Case 4
    [
        '182659 Verify report layout displays correctly without alignment issues',
        '',
        '',
        STORY_182659.assignedTo,
        STORY_182659.state,
        STORY_182659.productRelease,
        STORY_182659.component,
        STORY_182659.automationStatus,
        STORY_182659.newPriority,
        STORY_182659.estimatedTestingTime
    ],
    [
        '',
        'Open Check Reconciliation Report in standard 1920x1080 resolution',
        'Report displays properly without horizontal scrolling or layout issues',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify column widths are appropriate and content is not truncated',
        'All column content is fully visible without truncation',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Test report display at different zoom levels (90%, 110%, 125%)',
        'Column alignment is maintained at all tested zoom levels',
        '', '', '', '', '', '', ''
    ],
    [
        '',
        'Verify visual alignment between T-Recs and Match Output sections',
        'Both sections are visually aligned with consistent spacing and formatting',
        '', '', '', '', '', '', ''
    ]
];

function generateExactTemplateFormat() {
    const workbook = XLSX.utils.book_new();
    
    // Create worksheet with exact template headers
    const headers = [
        'Title',
        'Step Action', 
        'Step Result',
        'Assigned to',
        'State',
        'Product Release ',  // Note the space after "Release" - matching template exactly
        'Component',
        'Automation Status',
        'New priority',
        'Estimated Manual testing time'
    ];
    
    // Combine headers with test case data
    const worksheetData = [headers, ...testCasesData];
    
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Set column widths to match template
    worksheet['!cols'] = [
        { width: 80 },  // Title
        { width: 80 },  // Step Action
        { width: 80 },  // Step Result  
        { width: 30 },  // Assigned to
        { width: 12 },  // State
        { width: 20 },  // Product Release
        { width: 25 },  // Component
        { width: 18 },  // Automation Status
        { width: 15 },  // New priority
        { width: 25 }   // Estimated Manual testing time
    ];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    
    // Save file
    const timestamp = Date.now();
    const fileName = `TestCases_182659_ExactVSTSTemplate_${timestamp}.xlsx`;
    const filePath = path.join(__dirname, fileName);
    
    XLSX.writeFile(workbook, filePath);
    
    return filePath;
}

function displaySummary() {
    console.log('🎯 TEST CASES GENERATED USING EXACT VSTS TEMPLATE FORMAT');
    console.log('========================================================\n');
    
    console.log(`📋 Story: ${STORY_182659.title}`);
    console.log(`🏷️  Story ID: ${STORY_182659.id}`);
    console.log(`👤 Assigned To: ${STORY_182659.assignedTo}`);
    console.log(`🎯 Focus: T-Recs vs Match Output totals columns alignment\n`);
    
    console.log('📊 Test Cases Generated:');
    console.log('1. Verify totals columns alignment between T-Recs and Match Output');
    console.log('2. Verify column headers consistency between T-Recs and Match Output sections'); 
    console.log('3. Verify totals calculations accuracy between T-Recs and Match Output');
    console.log('4. Verify report layout displays correctly without alignment issues');
    
    console.log('\n🔧 Template Format Compliance:');
    console.log('✓ Exact header structure from Template VSTS (1).xlsx');
    console.log('✓ Title row followed by step rows format');
    console.log('✓ Empty cells in step rows where required');
    console.log('✓ Proper field values (High priority, Planned automation, etc.)');
    console.log('✓ Story-specific content focused on reconciliation alignment');
}

function run() {
    displaySummary();
    
    console.log('\n📄 Creating Excel file using exact VSTS template format...');
    const filePath = generateExactTemplateFormat();
    
    console.log(`\n✅ EXACT VSTS TEMPLATE Excel file generated: ${path.basename(filePath)}`);
    console.log('\n📋 Ready for direct upload to Azure DevOps!');
    
    return filePath;
}

// Execute
const resultFile = run();

export { testCasesData, generateExactTemplateFormat };