const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Sample test case data for demonstration
const sampleStory = {
  id: 154746,
  title: '#3- Match Dashboard - Aged Transactions',
  assignedTo: 'Ethan Hayes',
  storyPoints: 5,
  state: 'In Code Review'
};

const sampleTestCases = [
  {
    id: 'TC_154746_001',
    title: 'Verify Overdue Transactions Widget Display on Dashboard',
    type: 'Functional',
    priority: 'Critical',
    category: 'Core Functionality',
    preconditions: 'User is logged in and has access to Match Dashboard with unmatched transactions data available',
    steps: [
      'Navigate to the Match Dashboard',
      'Locate the "Overdue transactions" widget',
      'Verify the widget displays as a bar chart',
      'Confirm unmatched transactions are shown in aging buckets'
    ],
    expectedResult: 'Dashboard displays "Overdue transactions" widget as a bar chart showing unmatched transactions grouped by aging buckets',
    mapsToAC: 'Dashboard Widget Display'
  },
  {
    id: 'TC_154746_002',
    title: 'Verify Default 6 Aging Buckets Configuration',
    type: 'Functional',
    priority: 'High',
    category: 'Configuration',
    preconditions: 'User accesses the dashboard for the first time or with default settings',
    steps: [
      'Access the Overdue transactions widget',
      'Examine the aging bucket labels',
      'Verify all 6 default buckets are present: 0-30, 31-60, 61-90, 91-120, 121-180, 181+',
      'Confirm transactions are correctly categorized in appropriate buckets'
    ],
    expectedResult: 'Widget displays exactly 6 aging buckets with correct day ranges: 0-30, 31-60, 61-90, 91-120, 121-180, 181+',
    mapsToAC: 'Aging Buckets Configuration'
  },
  {
    id: 'TC_154746_003',
    title: 'Verify Amount and Count Toggle Functionality',
    type: 'Functional',
    priority: 'High',
    category: 'Display Options',
    preconditions: 'Dashboard loaded with multiple transactions of varying amounts in different aging buckets',
    steps: [
      'Locate the Amount/Count toggle control',
      'Verify default display mode',
      'Toggle to "Count" mode and verify bars show transaction counts',
      'Note the Y-axis scale and bar heights for transaction counts',
      'Toggle to "Amount" mode and verify bars show monetary amounts'
    ],
    expectedResult: 'Toggle successfully switches between showing transaction counts vs. monetary amounts. Y-axis and bar heights update appropriately.',
    mapsToAC: 'Amount vs Count Display'
  }
];

function generateExcelTestCases() {
  const outputDir = path.join(__dirname, '..', 'generated-testcases');
  const templatePath = path.join(__dirname, '..', 'docs', 'Template VSTS (1).xlsx');
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  try {
    let workbook;

    // Try to read the template file
    if (fs.existsSync(templatePath)) {
      console.log('📋 Using Excel template from docs folder...');
      workbook = XLSX.readFile(templatePath);
      console.log('📋 Template loaded successfully');
      console.log('📋 Available sheets:', workbook.SheetNames);
    } else {
      console.log('📋 Template not found, creating new Excel workbook...');
      // Create a new workbook if template doesn't exist
      workbook = XLSX.utils.book_new();
    }

    // Prepare test case data for Excel
    const excelData = [
      // Header row
      [
        'Test Case ID',
        'Test Case Title', 
        'Test Type',
        'Priority',
        'Category',
        'Preconditions',
        'Test Steps',
        'Expected Result',
        'Maps to AC',
        'User Story ID',
        'Story Title',
        'Assigned To',
        'Story Points',
        'Story State'
      ]
    ];

    // Add test case data
    sampleTestCases.forEach((testCase) => {
      const stepsText = testCase.steps.map((step, i) => `${i + 1}. ${step}`).join('\\n');
      
      excelData.push([
        testCase.id,
        testCase.title,
        testCase.type,
        testCase.priority,
        testCase.category,
        testCase.preconditions || 'None specified',
        stepsText,
        testCase.expectedResult,
        testCase.mapsToAC,
        sampleStory.id.toString(),
        sampleStory.title,
        sampleStory.assignedTo,
        sampleStory.storyPoints.toString(),
        sampleStory.state
      ]);
    });

    // Create new worksheet with our data
    const newWorksheet = XLSX.utils.aoa_to_sheet(excelData);
    
    // Auto-size columns
    const colWidths = [
      { wch: 15 }, // Test Case ID
      { wch: 50 }, // Test Case Title
      { wch: 12 }, // Test Type
      { wch: 10 }, // Priority
      { wch: 18 }, // Category
      { wch: 40 }, // Preconditions
      { wch: 70 }, // Test Steps
      { wch: 50 }, // Expected Result
      { wch: 20 }, // Maps to AC
      { wch: 15 }, // User Story ID
      { wch: 40 }, // Story Title
      { wch: 20 }, // Assigned To
      { wch: 12 }, // Story Points
      { wch: 15 }  // Story State
    ];
    newWorksheet['!cols'] = colWidths;

    // Set row heights for better readability
    if (!newWorksheet['!rows']) newWorksheet['!rows'] = [];
    for (let i = 1; i <= sampleTestCases.length; i++) {
      newWorksheet['!rows'][i] = { hpt: 60 }; // Height in points
    }

    // Add worksheet to workbook
    const sheetName = `TestCases_${sampleStory.id}`;
    XLSX.utils.book_append_sheet(workbook, newWorksheet, sheetName);

    // Generate filename and save
    const timestamp = Date.now();
    const excelFileName = `TestCases_${sampleStory.id}_${timestamp}.xlsx`;
    const excelFilePath = path.join(outputDir, excelFileName);
    
    XLSX.writeFile(workbook, excelFilePath);
    
    console.log(`✅ Excel file saved: ${excelFilePath}`);
    console.log(`📊 Generated ${sampleTestCases.length} test cases in Excel format`);
    console.log(`📋 Sheet name: ${sheetName}`);
    
    return excelFilePath;

  } catch (error) {
    console.error('❌ Failed to generate Excel file:', error.message);
    throw error;
  }
}

// Test the Excel generation
console.log('🚀 Testing Excel test case generation...');
generateExcelTestCases();
console.log('✅ Excel generation test completed!');