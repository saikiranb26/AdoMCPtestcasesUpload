// Generate Excel for Bug 189675 - Following proven 190619 approach
// This generates comprehensive test cases for User Admin filtering bug

import * as XLSX from 'xlsx';

const bug189675Details = {
    id: "189675",
    title: "Landing on Users page shows both Active and Inactive users - Edinburgh",
    component: "Close and Compliance", 
    productRelease: "Cadency Edinburgh",
    area: "Cadency\\Close and Compliance",
    description: `User Admin page shows both active and inactive users on initial load despite Active filter being selected.
    Issue: Initial page shows 843 users (Active + Inactive) but after clicking Apply shows 774 users (Active only).
    
    Reproduction Steps:
    1. Login to Cadency Edinburgh
    2. Navigate to Admin > Users
    3. Observe initial user count shows 843 (both Active and Inactive)
    4. Click Apply button with Active filter selected
    5. User count changes to 774 (Active only)
    
    Expected: Active filter should show only 774 active users on initial load without requiring Apply click.`
};

const testCases = [
    {
        id: "189675-TC001",
        title: "Verify Active Users Filter Shows Only Active Users on Initial Load - Edinburgh",
        priority: "High",
        description: "Test case to verify that the Active users filter on the User Admin page displays only active users on initial page load, without requiring the Apply button to be clicked.",
        steps: [
            "1. Login to Cadency Edinburgh environment|User successfully logs in to the application",
            "2. Navigate to Admin section|Admin section is accessible and loads", 
            "3. Click on Users option in Admin menu|Users page loads with filter options visible",
            "4. Verify that Active filter is selected by default and only active users are displayed (should show 774 users, not 843)|Active filter is selected and only active users are displayed without clicking Apply button"
        ],
        estimatedTime: "5",
        automation: "Not Automated",
        masterRegression: "Yes",
        performanceTest: "No"
    },
    {
        id: "189675-TC002", 
        title: "Verify Apply Button Filters Active Users Correctly - Edinburgh",
        priority: "High",
        description: "Test case to verify that clicking the Apply button with Active filter selected correctly filters and displays only active users.",
        steps: [
            "1. Navigate to Admin > Users page in Cadency Edinburgh|Users page is displayed with filter options",
            "2. Ensure Active filter is selected and click Apply button|Apply button is clicked successfully",
            "3. Verify that user count changes from 843 to 774 (only active users displayed)|Active users are filtered correctly showing 774 users instead of 843"
        ],
        estimatedTime: "3",
        automation: "Not Automated", 
        masterRegression: "Yes",
        performanceTest: "No"
    },
    {
        id: "189675-TC003",
        title: "Verify Inactive Users Filter Functionality - Edinburgh", 
        priority: "Medium",
        description: "Test case to verify that selecting Inactive filter displays only inactive users and applies the filter correctly.",
        steps: [
            "1. Navigate to Admin > Users page in Cadency Edinburgh|Users page is displayed with default Active filter",
            "2. Select Inactive filter option|Inactive filter is selected",
            "3. Click Apply button|Apply button is clicked",
            "4. Verify that only inactive users are displayed (should show 69 users: 843 total - 774 active = 69 inactive)|Only inactive users are displayed with correct count"
        ],
        estimatedTime: "4",
        automation: "Not Automated",
        masterRegression: "Yes", 
        performanceTest: "No"
    },
    {
        id: "189675-TC004",
        title: "Verify All Users Filter Shows Complete User List - Edinburgh",
        priority: "Medium",
        description: "Test case to verify that selecting All filter displays the complete user list including both active and inactive users (843 total).",
        steps: [
            "1. Navigate to Admin > Users page in Cadency Edinburgh|Users page is displayed with Active filter selected by default",
            "2. Select All filter option|All filter option is selected", 
            "3. Click Apply button|Apply button is clicked successfully",
            "4. Verify that all users are displayed (should show 843 total users including active and inactive)|All users are displayed showing complete list of 843 users"
        ],
        estimatedTime: "3",
        automation: "Not Automated",
        masterRegression: "Yes",
        performanceTest: "No"
    },
    {
        id: "189675-TC005",
        title: "Verify User Status Display Consistency Across Filters - Edinburgh",
        priority: "Medium", 
        description: "Test case to verify that user status indicators are consistently displayed across different filter options and that status values align with the selected filter.",
        steps: [
            "1. Navigate to Admin > Users page in Cadency Edinburgh|Users page is displayed",
            "2. With Active filter, verify all displayed users have Active status indicators|All users shown have Active status consistently displayed",
            "3. Switch to Inactive filter and click Apply|Inactive filter is applied",
            "4. Verify all displayed users have Inactive status indicators|All users shown have Inactive status consistently displayed", 
            "5. Switch to All filter and click Apply|All filter is applied",
            "6. Verify users are displayed with correct Active/Inactive status indicators matching their actual status|User status indicators are accurate and consistent with user actual status"
        ],
        estimatedTime: "6",
        automation: "Not Automated",
        masterRegression: "Yes",
        performanceTest: "No"
    }
];

// Create Excel workbook
const wb = XLSX.utils.book_new();

// Prepare data for Excel
const excelData = [];

// Header row
excelData.push([
    'Test Case ID',
    'Title', 
    'Priority',
    'Description',
    'Test Steps',
    'Expected Results',
    'Estimated Time (min)',
    'Automation Status',
    'Master Regression Suite',
    'Performance Test',
    'Component',
    'Product Release',
    'Area Path',
    'Bug Reference'
]);

// Data rows
testCases.forEach(tc => {
    const stepText = tc.steps.map(step => {
        const parts = step.split('|');
        return parts[0];
    }).join('\n');
    
    const resultText = tc.steps.map(step => {
        const parts = step.split('|');
        return parts[1] || '';
    }).join('\n');

    excelData.push([
        tc.id,
        tc.title,
        tc.priority, 
        tc.description,
        stepText,
        resultText,
        tc.estimatedTime,
        tc.automation,
        tc.masterRegression,
        tc.performanceTest,
        bug189675Details.component,
        bug189675Details.productRelease,
        bug189675Details.area,
        `Bug ${bug189675Details.id}`
    ]);
});

// Create worksheet
const ws = XLSX.utils.aoa_to_sheet(excelData);

// Set column widths
const colWidths = [
    {wch: 15}, // Test Case ID
    {wch: 60}, // Title
    {wch: 10}, // Priority
    {wch: 80}, // Description  
    {wch: 100}, // Test Steps
    {wch: 100}, // Expected Results
    {wch: 15}, // Estimated Time
    {wch: 15}, // Automation Status
    {wch: 20}, // Master Regression
    {wch: 15}, // Performance Test
    {wch: 20}, // Component
    {wch: 20}, // Product Release
    {wch: 30}, // Area Path
    {wch: 15}  // Bug Reference
];
ws['!cols'] = colWidths;

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'Bug 189675 Test Cases');

// Add summary sheet
const summaryData = [
    ['Bug Information', ''],
    ['Bug ID', bug189675Details.id],
    ['Title', bug189675Details.title], 
    ['Component', bug189675Details.component],
    ['Product Release', bug189675Details.productRelease],
    ['Area Path', bug189675Details.area],
    ['', ''],
    ['Test Case Summary', ''],
    ['Total Test Cases', testCases.length],
    ['High Priority', testCases.filter(tc => tc.priority === 'High').length],
    ['Medium Priority', testCases.filter(tc => tc.priority === 'Medium').length],
    ['Total Estimated Time', testCases.reduce((sum, tc) => sum + parseInt(tc.estimatedTime), 0) + ' minutes'],
    ['', ''],
    ['Test Coverage Areas', ''],
    ['Active Filter Initial Load', 'TC001'],
    ['Apply Button Functionality', 'TC002'], 
    ['Inactive Filter Testing', 'TC003'],
    ['All Filter Testing', 'TC004'],
    ['Status Consistency Testing', 'TC005']
];

const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
summaryWs['!cols'] = [{wch: 25}, {wch: 50}];
XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

// Write Excel file
const fileName = `Bug_189675_TestCases_${new Date().toISOString().split('T')[0]}.xlsx`;
XLSX.writeFile(wb, fileName);

console.log(`✅ Excel file generated successfully: ${fileName}`);
console.log(`📊 Generated ${testCases.length} comprehensive test cases for Bug 189675`);
console.log(`🎯 Covers: User Admin filtering, Active/Inactive filters, Apply button functionality`);
console.log(`⏱️  Total estimated testing time: ${testCases.reduce((sum, tc) => sum + parseInt(tc.estimatedTime), 0)} minutes`);
console.log(`\n📁 File ready for review and modifications before upload to Azure DevOps`);