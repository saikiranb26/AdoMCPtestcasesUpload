import * as XLSX from 'xlsx';
import * as path from 'path';

// Story 182659 details
const STORY_182659 = {
    id: 182659,
    title: "B - Truist - Check Reconciliation Report — Totals Columns Alignment Mismatches (T-Recs vs. Match Output)",
    state: "In Test",
    assignedTo: "Bolem Sai Kiran",
    priority: 3,
    component: "Close",
    productRelease: "Cadency Dallas"
};

// Test cases in the correct simple format (like your reference templates)
const testCases = [
    {
        title: "182659 - Verify totals columns alignment between T-Recs and Match Output",
        priority: "High",
        description: "Verify that totals columns are properly aligned between T-Recs and Match Output in the Check Reconciliation Report for Truist.",
        steps: [
            { action: "Login to Cadency application and navigate to Check Reconciliation Report", expected: "User successfully accesses Check Reconciliation Report page" },
            { action: "Generate reconciliation report for Truist with T-Recs and Match Output data", expected: "Report displays both T-Recs and Match Output sections with data" },
            { action: "Verify totals columns in T-Recs section are properly aligned", expected: "T-Recs totals columns display with correct alignment and formatting" },
            { action: "Verify totals columns in Match Output section align with T-Recs columns", expected: "Match Output totals columns are properly aligned with corresponding T-Recs columns" }
        ]
    },
    {
        title: "182659 - Verify column headers consistency between T-Recs and Match Output",
        priority: "High",
        description: "Verify that column headers are consistent and properly positioned between T-Recs and Match Output sections.",
        steps: [
            { action: "Access Check Reconciliation Report and generate report with Truist data", expected: "Report is generated successfully with T-Recs and Match Output data" },
            { action: "Examine column headers in T-Recs section for proper labeling", expected: "T-Recs section displays clear and properly labeled column headers" },
            { action: "Examine column headers in Match Output section for consistency", expected: "Match Output section headers match and align with T-Recs headers" },
            { action: "Verify no missing or misaligned headers between sections", expected: "All headers are present and properly aligned with no mismatches" }
        ]
    },
    {
        title: "182659 - Verify totals calculations accuracy between T-Recs and Match Output",
        priority: "High", 
        description: "Verify that totals calculations are accurate and consistent between T-Recs and Match Output sections.",
        steps: [
            { action: "Generate Check Reconciliation Report with known test data for Truist", expected: "Report is generated with predefined test data for validation" },
            { action: "Verify T-Recs totals calculations are mathematically correct", expected: "T-Recs totals match expected calculated values" },
            { action: "Verify Match Output totals calculations are mathematically correct", expected: "Match Output totals match expected calculated values" },
            { action: "Compare totals between T-Recs and Match Output for consistency", expected: "Totals are consistent and properly aligned between both sections" }
        ]
    },
    {
        title: "182659 - Verify report layout displays correctly without alignment issues",
        priority: "High",
        description: "Verify that the Check Reconciliation Report layout displays correctly and maintains proper column alignment.",
        steps: [
            { action: "Open Check Reconciliation Report in standard 1920x1080 resolution", expected: "Report displays properly without horizontal scrolling or layout issues" },
            { action: "Verify column widths are appropriate and content is not truncated", expected: "All column content is fully visible without truncation" },
            { action: "Test report display at different zoom levels (90%, 110%, 125%)", expected: "Column alignment is maintained at all tested zoom levels" },
            { action: "Verify visual alignment between T-Recs and Match Output sections", expected: "Both sections are visually aligned with consistent spacing and formatting" }
        ]
    },
    {
        title: "182659 - Verify cross-browser compatibility for report alignment",
        priority: "High",
        description: "Verify that the reconciliation report displays correctly across different browsers without alignment issues.",
        steps: [
            { action: "Test Check Reconciliation Report display in Chrome browser", expected: "Report displays correctly in Chrome with proper column alignment" },
            { action: "Test the same report in Firefox browser", expected: "Report displays consistently in Firefox with same alignment as Chrome" },
            { action: "Test the report display in Microsoft Edge browser", expected: "Report maintains consistent formatting and alignment in Edge" },
            { action: "Compare alignment consistency across all tested browsers", expected: "All browsers display identical alignment with no cross-browser issues" }
        ]
    }
];

function generateCorrectFormatExcel() {
    const workbook = XLSX.utils.book_new();
    
    // Create the main worksheet with the correct simple format
    const worksheetData = [];
    
    // Header row
    worksheetData.push([
        'Test Case ID',
        'Title', 
        'Description',
        'Priority',
        'Component',
        'Product Release',
        'Step Action',
        'Step Expected',
        'Area Path',
        'Iteration Path',
        'Automation Status',
        'Story ID'
    ]);
    
    // Add test case data
    testCases.forEach((testCase, tcIndex) => {
        testCase.steps.forEach((step, stepIndex) => {
            const row = [
                stepIndex === 0 ? `TC_182659_${String(tcIndex + 1).padStart(3, '0')}` : '', // Test Case ID only on first step
                stepIndex === 0 ? testCase.title : '', // Title only on first step
                stepIndex === 0 ? testCase.description : '', // Description only on first step
                stepIndex === 0 ? testCase.priority : '', // Priority only on first step
                stepIndex === 0 ? STORY_182659.component : '', // Component only on first step
                stepIndex === 0 ? STORY_182659.productRelease : '', // Product Release only on first step
                step.action, // Step action for every row
                step.expected, // Step expected for every row
                stepIndex === 0 ? 'Cadency\\Safe Program\\Cadency Dallas\\Reconciliation' : '', // Area Path only on first step
                stepIndex === 0 ? 'Cadency\\Cadency Dallas\\Release 7\\Sprint 15' : '', // Iteration Path only on first step
                stepIndex === 0 ? 'Planned' : '', // Automation Status only on first step
                stepIndex === 0 ? STORY_182659.id : '' // Story ID only on first step
            ];
            worksheetData.push(row);
        });
    });
    
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Set column widths
    worksheet['!cols'] = [
        { width: 20 }, // Test Case ID
        { width: 70 }, // Title
        { width: 60 }, // Description
        { width: 12 }, // Priority
        { width: 15 }, // Component
        { width: 20 }, // Product Release
        { width: 80 }, // Step Action
        { width: 80 }, // Step Expected
        { width: 50 }, // Area Path
        { width: 40 }, // Iteration Path
        { width: 18 }, // Automation Status
        { width: 12 }  // Story ID
    ];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');
    
    // Create summary sheet
    const summaryData = [
        ['Field', 'Value'],
        ['Story ID', STORY_182659.id],
        ['Story Title', STORY_182659.title],
        ['State', STORY_182659.state],
        ['Assigned To', STORY_182659.assignedTo],
        ['Priority', STORY_182659.priority],
        ['Component', STORY_182659.component],
        ['Product Release', STORY_182659.productRelease],
        ['Total Test Cases', testCases.length],
        ['Total Steps', testCases.reduce((sum, tc) => sum + tc.steps.length, 0)],
        ['Format Type', 'Simple Action/Expected (Reference Template)'],
        ['Generated On', new Date().toLocaleString()]
    ];
    
    const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
    summaryWorksheet['!cols'] = [{ width: 25 }, { width: 80 }];
    XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');
    
    // Save file
    const timestamp = Date.now();
    const fileName = `TestCases_182659_CorrectFormat_${timestamp}.xlsx`;
    const filePath = path.join(__dirname, fileName);
    
    XLSX.writeFile(workbook, filePath);
    
    return filePath;
}

function displayManualInstructions() {
    console.log('🎯 TEST CASES FOR STORY 182659 - CORRECT REFERENCE FORMAT');
    console.log('=========================================================\n');
    
    console.log(`📋 Story: ${STORY_182659.title}`);
    console.log(`🏷️  Story ID: ${STORY_182659.id}`);
    console.log(`👤 Assigned To: ${STORY_182659.assignedTo}`);
    console.log(`🎯 Focus: T-Recs vs Match Output alignment issues\n`);
    
    testCases.forEach((testCase, index) => {
        console.log(`TEST CASE ${index + 1}:`);
        console.log(`Title: ${testCase.title}`);
        console.log(`Priority: ${testCase.priority}`);
        console.log(`Description: ${testCase.description}`);
        console.log('Steps:');
        testCase.steps.forEach((step, stepIndex) => {
            console.log(`  ${stepIndex + 1}. ${step.action}`);
            console.log(`     Expected: ${step.expected}`);
        });
        console.log('');
    });
    
    console.log('📊 SUMMARY:');
    console.log(`• Total Test Cases: ${testCases.length}`);
    console.log(`• Total Test Steps: ${testCases.reduce((sum, tc) => sum + tc.steps.length, 0)}`);
    console.log(`• Priority: High (all test cases)`);
    console.log(`• Format: Simple Action/Expected (matches reference templates)`);
    console.log(`• Focus Area: Reconciliation Report Column Alignment`);
}

function run() {
    displayManualInstructions();
    
    console.log('\n📄 Creating Excel file with correct reference format...');
    const filePath = generateCorrectFormatExcel();
    
    console.log(`\n✅ CORRECT FORMAT Excel file generated: ${path.basename(filePath)}`);
    console.log('\n🔧 Format Details:');
    console.log('• Simple Action/Expected step format');
    console.log('• No complex XML encoding');
    console.log('• Matches your reference template pattern');
    console.log('• Story-specific content for reconciliation alignment');
    console.log('• Ready for manual entry or import');
    
    return filePath;
}

// Execute
const resultFile = run();

export { testCases, generateCorrectFormatExcel };