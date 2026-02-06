const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Story 184374 details with CORRECTED values
const story = {
  id: 184374,
  title: "Block access to URLs for users with no permission - legacy pages",
  description: "Block access to URLs for users with no permission - legacy pages",
  acceptanceCriteria: "URLs should be blocked for users without proper permissions",
  state: "In Test",
  priority: 2,
  storyPoints: 5,
  assignedTo: "Shweta Chandrakanth",
  iteration: "Cadency\\Sprint 88",
  area: "Cadency\\Security",
  tags: ["Security", "Access Control"],
  // CORRECTED VALUES AS REQUESTED
  component: "Close and Compliance",
  productRelease: "Cadency Dallas"
};

// Test cases in VSTS format with action/result pairs
const testCases = [
  {
    id: "184374_TC_001",
    title: "Block access to URLs for users with no permission - legacy pages",
    priority: "High",
    steps: [
      { action: "Login as a user without permission to access legacy pages", result: "User is successfully logged in" },
      { action: "Navigate to a legacy page URL directly via browser address bar", result: "System blocks access and displays appropriate error message" },
      { action: "Verify error message is clear and indicates lack of permission", result: "Error message clearly states user does not have permission to access this page" },
      { action: "Attempt to access legacy page through internal links or navigation", result: "All access attempts are blocked consistently" }
    ]
  },
  {
    id: "184374_TC_002", 
    title: "Allow access to URLs for users with proper permission - legacy pages",
    priority: "High",
    steps: [
      { action: "Login as a user with permission to access legacy pages", result: "User is successfully logged in" },
      { action: "Navigate to a legacy page URL directly via browser address bar", result: "User successfully accesses the legacy page" },
      { action: "Verify page content loads correctly and all functionality works", result: "Legacy page displays properly with full functionality" },
      { action: "Test navigation between legacy pages", result: "User can navigate freely between permitted legacy pages" }
    ]
  },
  {
    id: "184374_TC_003",
    title: "Verify permission configuration for legacy page access",
    priority: "Medium", 
    steps: [
      { action: "Access permission configuration for legacy pages", result: "Configuration interface is accessible" },
      { action: "Verify permission settings for legacy page access are properly configured", result: "Permission settings match security requirements" },
      { action: "Test permission changes take effect immediately", result: "Permission changes are applied without system restart" },
      { action: "Verify audit logging of permission checks", result: "All permission checks are logged for security audit" }
    ]
  },
  {
    id: "184374_TC_004",
    title: "Handle edge cases and error scenarios for URL access blocking", 
    priority: "Medium",
    steps: [
      { action: "Test with session timeout during legacy page access attempt", result: "System properly handles timeout and blocks access" },
      { action: "Test with malformed URLs or injection attempts", result: "System securely handles malformed requests" },
      { action: "Verify behavior with cached pages or browser back button", result: "Access remains blocked through all navigation methods" },
      { action: "Test concurrent permission changes during access attempts", result: "System handles concurrent changes gracefully" }
    ]
  }
];

function generateFinalCorrectVSTSFormat(): string {
  const templatePath = path.join(__dirname, 'docs', 'Template VSTS (1).xlsx');
  const outputDir = path.join(__dirname, 'generated-testcases');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  try {
    let workbook: any;

    if (fs.existsSync(templatePath)) {
      console.log('📋 Using Excel template from docs folder...');
      workbook = XLSX.readFile(templatePath);
    } else {
      console.error('❌ Template file not found!');
      throw new Error('Template VSTS (1).xlsx not found in docs folder');
    }

    // Get the first worksheet
    const wsName = workbook.SheetNames[0];
    const ws = workbook.Sheets[wsName];
    
    // Clear all existing data but preserve headers (row 0)
    // First, get the current range
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:J10');
    
    // Clear all cells from row 1 onwards (keep headers in row 0)
    for (let R = 1; R <= range.e.r; R++) {
      for (let C = 0; C <= range.e.c; C++) {
        const cellAddress = XLSX.utils.encode_cell({c: C, r: R});
        delete ws[cellAddress];
      }
    }
    
    // Start from row 1 (0-indexed, keeping headers in row 0)
    let currentRow = 1;
    
    testCases.forEach((testCase, testIndex) => {
      // First row for each test case: Title and metadata
      const titleCell = XLSX.utils.encode_cell({c: 0, r: currentRow}); // Column A - Title
      const assignedToCell = XLSX.utils.encode_cell({c: 3, r: currentRow}); // Column D - Assigned to
      const stateCell = XLSX.utils.encode_cell({c: 4, r: currentRow}); // Column E - State  
      const releaseCell = XLSX.utils.encode_cell({c: 5, r: currentRow}); // Column F - Product Release
      const componentCell = XLSX.utils.encode_cell({c: 6, r: currentRow}); // Column G - Component
      const automationCell = XLSX.utils.encode_cell({c: 7, r: currentRow}); // Column H - Automation Status
      const priorityCell = XLSX.utils.encode_cell({c: 8, r: currentRow}); // Column I - New priority
      const timeCell = XLSX.utils.encode_cell({c: 9, r: currentRow}); // Column J - Estimated Manual testing time
      
      // Format title exactly like VSTS template: StoryID + Title
      const formattedTitle = `${story.id}  ${testCase.title}`;
      
      ws[titleCell] = { v: formattedTitle, t: 's' };
      ws[assignedToCell] = { v: `${story.assignedTo} <${story.assignedTo.toLowerCase().replace(' ', '')}@trintech.com>`, t: 's' };
      ws[stateCell] = { v: story.state, t: 's' };
      ws[releaseCell] = { v: story.productRelease, t: 's' }; // CORRECTED: Using Cadency Dallas
      ws[componentCell] = { v: story.component, t: 's' }; // CORRECTED: Using Close and Compliance
      ws[automationCell] = { v: 'Planned', t: 's' };
      ws[priorityCell] = { v: testCase.priority, t: 's' };
      ws[timeCell] = { v: story.storyPoints, t: 'n' };
      
      currentRow++;
      
      // Add test steps - each step gets its own row with action and result
      testCase.steps.forEach((step) => {
        const actionCell = XLSX.utils.encode_cell({c: 1, r: currentRow}); // Column B - Step Action
        const resultCell = XLSX.utils.encode_cell({c: 2, r: currentRow}); // Column C - Step Result
        
        ws[actionCell] = { v: step.action, t: 's' };
        ws[resultCell] = { v: step.result, t: 's' };
        
        currentRow++;
      });
      
      // Add a blank row between test cases for better readability (except for the last test case)
      if (testIndex < testCases.length - 1) {
        currentRow++;
      }
    });
    
    // Update the range to include all our new data
    const newRange = XLSX.utils.encode_range({
      s: { c: 0, r: 0 },
      e: { c: 9, r: currentRow - 1 }
    });
    ws['!ref'] = newRange;

    const timestamp = Date.now();
    const excelFileName = `FINAL_CORRECTED_testcases_${story.id}_${timestamp}.xlsx`;
    const excelFilePath = path.join(outputDir, excelFileName);
    
    XLSX.writeFile(workbook, excelFilePath);
    
    console.log(`📊 Final corrected Excel file saved: ${excelFilePath}`);
    console.log(`✅ Generated ${testCases.length} test cases in proper VSTS Template format`);
    console.log(`📋 Test cases cover: Access Control, Permission Configuration, Error Handling`);
    
    return excelFilePath;

  } catch (error) {
    console.error('❌ Failed to generate Excel file:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

// Run the correction
try {
  console.log(`🚀 Generating FINAL CORRECTED VSTS format test cases for Story ${story.id}...`);
  console.log(`📖 Story: "${story.title}"`);
  console.log(`👤 Assigned to: ${story.assignedTo}`);
  console.log(`🏢 Component: ${story.component} (CORRECTED)`);
  console.log(`📦 Product Release: ${story.productRelease} (CORRECTED)`);
  console.log(`🎯 Priority: ${story.priority}, Story Points: ${story.storyPoints}`);
  console.log(`📅 State: ${story.state}\n`);
  
  const filePath = generateFinalCorrectVSTSFormat();
  
  console.log(`\n🎉 Success! Test cases generated with CORRECTED values.`);
  console.log(`📂 File location: ${filePath}`);
  console.log(`\n✅ CORRECTED VALUES:`);
  console.log(`• Component: "Close and Compliance"`);
  console.log(`• Product Release: "Cadency Dallas"`);
  console.log(`\n📋 Format Details:`);
  console.log(`• Column A: Test Case Title (Story ID + Description)`);
  console.log(`• Column B: Step Action`);
  console.log(`• Column C: Step Result`);
  console.log(`• Column D: Assigned To`);
  console.log(`• Column E: State`);
  console.log(`• Column F: Product Release (Cadency Dallas)`);
  console.log(`• Column G: Component (Close and Compliance)`);
  console.log(`• Column H-J: Automation, Priority, Time`);
  
} catch (error) {
  console.error('❌ Generation failed:', error);
}