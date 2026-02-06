import * as fs from 'fs';
import * as path from 'path';
import * as xlsx from 'xlsx';

// Test case template structure matching Story 178371 format
interface TestCase {
  id: string;
  title: string;
  type: string;
  priority: string;
  preconditions: string;
  steps: string[];
  expectedResult: string;
  mapsToAC: string;
  category: string;
}

interface Story {
  id: number;
  title: string;
  description: string;
  acceptanceCriteria: string;
  state: string;
  priority: number;
  storyPoints: number;
  assignedTo: string;
  iteration: string;
  area: string;
  tags: string[];
}

interface TestCaseOutput {
  story: Story;
  testCases: TestCase[];
  generatedAt: string;
  totalTestCases: number;
}

// Generate standardized test cases following Story 178371 format
function generateConsistentTestCases(story: Story): TestCase[] {
  return [
    {
      id: `TC_${story.id}_001`,
      title: "Verify Error Handling and Edge Cases",
      type: "Negative",
      priority: "Medium",
      preconditions: "System is accessible and various test scenarios can be executed",
      steps: [
        "Test with invalid input data",
        "Test with missing required information",
        "Test system behavior under error conditions",
        "Verify appropriate error messages are displayed",
        "Confirm system recovers gracefully from errors"
      ],
      expectedResult: "System should handle all error conditions gracefully with appropriate user feedback",
      mapsToAC: "Error Handling",
      category: "Error Handling"
    },
    {
      id: `TC_${story.id}_002`,
      title: "Verify Performance and Response Times",
      type: "Performance",
      priority: "Medium",
      preconditions: "System is under normal load and performance monitoring tools are available",
      steps: [
        "Execute key functionality multiple times",
        "Measure response times for critical operations",
        "Monitor system resource usage",
        "Test with varying load conditions",
        "Verify performance meets acceptable standards"
      ],
      expectedResult: "All operations should complete within acceptable time limits without performance degradation",
      mapsToAC: "Performance Requirements",
      category: "Performance"
    },
    {
      id: `TC_${story.id}_003`,
      title: "Verify Cross-Browser Compatibility",
      type: "Compatibility",
      priority: "Medium",
      preconditions: "Multiple browsers are available (Chrome, Firefox, Edge, Safari)",
      steps: [
        "Test functionality in Google Chrome",
        "Test functionality in Mozilla Firefox",
        "Test functionality in Microsoft Edge",
        "Compare visual appearance and behavior across browsers",
        "Verify all features work consistently"
      ],
      expectedResult: "Functionality should work consistently across all supported browsers",
      mapsToAC: "Browser Compatibility",
      category: "Compatibility"
    },
    {
      id: `TC_${story.id}_004`,
      title: "Verify No Regression in Existing Functionality",
      type: "Regression",
      priority: "High",
      preconditions: "Existing functionality is known and baseline tests are available",
      steps: [
        "Identify existing functionality that might be affected",
        "Execute regression test suite for related features",
        "Verify core application functionality remains intact",
        "Test integration points and data flows",
        "Confirm no unexpected side effects occur"
      ],
      expectedResult: "All existing functionality should continue to work without any regression",
      mapsToAC: "Regression Prevention",
      category: "Regression Testing"
    }
  ];
}

// Excel generation function using same approach as previous
function generateExcelData(testCaseData: TestCaseOutput): xlsx.WorkBook {
  const workbook = xlsx.utils.book_new();
  
  // Story Information Sheet
  const storyData = [
    ['Field', 'Value'],
    ['Story ID', testCaseData.story.id],
    ['Title', testCaseData.story.title],
    ['Description', testCaseData.story.description.replace(/<[^>]*>/g, '')],
    ['Acceptance Criteria', testCaseData.story.acceptanceCriteria.replace(/<[^>]*>/g, '')],
    ['State', testCaseData.story.state],
    ['Priority', testCaseData.story.priority],
    ['Story Points', testCaseData.story.storyPoints],
    ['Assigned To', testCaseData.story.assignedTo],
    ['Iteration', testCaseData.story.iteration],
    ['Area', testCaseData.story.area]
  ];
  
  const storySheet = xlsx.utils.aoa_to_sheet(storyData);
  xlsx.utils.book_append_sheet(workbook, storySheet, 'Story Information');
  
  // Test Cases Sheet
  const testCaseHeaders = [
    'Test Case ID', 'Title', 'Type', 'Priority', 'Preconditions', 
    'Test Steps', 'Expected Result', 'Maps to AC', 'Category'
  ];
  
  const testCaseRows = testCaseData.testCases.map(tc => [
    tc.id,
    tc.title,
    tc.type,
    tc.priority,
    tc.preconditions,
    tc.steps.join('\n'),
    tc.expectedResult,
    tc.mapsToAC,
    tc.category
  ]);
  
  const testCaseData_Excel = [testCaseHeaders, ...testCaseRows];
  const testCaseSheet = xlsx.utils.aoa_to_sheet(testCaseData_Excel);
  xlsx.utils.book_append_sheet(workbook, testCaseSheet, 'Test Cases');
  
  return workbook;
}

async function generateTestCasesConsistent() {
  try {
    console.log('Starting consistent test case generation for Story 184374...');
    
    // Use hardcoded story information matching the expected format
    const story: Story = {
      id: 184374,
      title: "Block access to URLs for users with no permission - legacy pages",
      description: "<div>Block access to URLs for users with no permission - legacy pages</div>",
      acceptanceCriteria: "<div>URLs should be blocked for users without proper permissions</div>",
      state: "In Development",
      priority: 2,
      storyPoints: 3,
      assignedTo: "Unassigned",
      iteration: "Cadency\\Sprint 88",
      area: "Cadency\\Security",
      tags: ["Security", "Access Control"]
    };
    
    console.log('Using story information for consistent format');
    
    // Generate standardized test cases
    const testCases = generateConsistentTestCases(story);
    
    console.log('Generated standardized test cases');
    
    // Create test case output structure
    const testCaseOutput: TestCaseOutput = {
      story,
      testCases,
      generatedAt: new Date().toISOString(),
      totalTestCases: testCases.length
    };
    
    // Generate timestamp for consistent file naming
    const timestamp = Date.now();
    const baseFilename = `testcases_${story.id}_${timestamp}`;
    
    // Create output directory
    const outputDir = path.join(__dirname, 'generated-testcases');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Generate JSON file
    const jsonFilePath = path.join(outputDir, `${baseFilename}.json`);
    fs.writeFileSync(jsonFilePath, JSON.stringify(testCaseOutput, null, 2));
    
    console.log(`Generated JSON file: ${jsonFilePath}`);
    
    // Generate Markdown file
    const markdownContent = generateMarkdownContent(testCaseOutput);
    const mdFilePath = path.join(outputDir, `${baseFilename}.md`);
    fs.writeFileSync(mdFilePath, markdownContent);
    
    console.log(`Generated Markdown file: ${mdFilePath}`);
    
    // Generate Excel file
    const workbook = generateExcelData(testCaseOutput);
    const excelFilePath = path.join(outputDir, `${baseFilename}.xlsx`);
    xlsx.writeFile(workbook, excelFilePath);
    
    console.log(`Generated Excel file: ${excelFilePath}`);
    
    console.log('Test case generation completed successfully!');
    console.log(`Total test cases generated: ${testCases.length}`);
    
  } catch (error) {
    console.error('Error generating test cases:', error);
    process.exit(1);
  }
}

function generateMarkdownContent(data: TestCaseOutput): string {
  const markdown = `# Test Cases for Story ${data.story.id}

## Story Information
- **ID:** ${data.story.id}
- **Title:** ${data.story.title}
- **Description:** ${data.story.description.replace(/<[^>]*>/g, '')}
- **Acceptance Criteria:** ${data.story.acceptanceCriteria.replace(/<[^>]*>/g, '')}
- **State:** ${data.story.state}
- **Priority:** ${data.story.priority}
- **Story Points:** ${data.story.storyPoints}
- **Assigned To:** ${data.story.assignedTo}
- **Iteration:** ${data.story.iteration}
- **Area:** ${data.story.area}
- **Tags:** ${data.story.tags.join(', ')}

## Test Cases

${data.testCases.map(tc => `
### ${tc.id}: ${tc.title}

- **Type:** ${tc.type}
- **Priority:** ${tc.priority}
- **Category:** ${tc.category}
- **Maps to AC:** ${tc.mapsToAC}

**Preconditions:**
${tc.preconditions}

**Test Steps:**
${tc.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}

**Expected Result:**
${tc.expectedResult}

---
`).join('')}

**Generated At:** ${data.generatedAt}
**Total Test Cases:** ${data.totalTestCases}
`;
  
  return markdown;
}

// Execute the generation
generateTestCasesConsistent();