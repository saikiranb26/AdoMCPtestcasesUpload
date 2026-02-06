const dotenv = require('dotenv');
const azdev = require('azure-devops-node-api');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const XLSX = require('xlsx');

// Load environment variables
dotenv.config();

interface UserStoryDetails {
  id: number;
  title: string;
  description: string;
  acceptanceCriteria: string;
  state: string;
  priority: string;
  storyPoints: number;
  assignedTo: string;
  iteration: string;
  area: string;
  tags: string[];
}

interface TestCase {
  id: string;
  title: string;
  type: string;
  priority: string;
  preconditions?: string;
  steps: string[];
  expectedResult: string;
  mapsToAC: string;
  category: string;
}

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    console.error(`❌ Missing required environment variable: ${key}`);
    process.exit(1);
  }
  return value;
}

async function fetchUserStory(workItemId: number): Promise<UserStoryDetails | null> {
  console.log('🔍 Loading environment variables...');
  const org = getEnv('AZDO_ORG');
  const project = getEnv('AZDO_PROJECT');
  const pat = getEnv('AZDO_PAT');

  console.log(`Organization: ${org}`);
  console.log(`Project: ${project}`);
  console.log(`PAT length: ${pat?.length || 0} characters`);

  if (!org || !project || !pat) {
    console.error('❌ Missing required environment variables');
    return null;
  }

  console.log('🔐 Authenticating with Azure DevOps...');
  const authHandler = azdev.getPersonalAccessTokenHandler(pat);
  const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);

  try {
    console.log('🌐 Getting Work Item Tracking API...');
    const witApi = await connection.getWorkItemTrackingApi();
    
    console.log(`📋 Fetching work item ${workItemId}...`);
    const workItem = await witApi.getWorkItem(workItemId, undefined, undefined, undefined);
    
    if (!workItem || !workItem.fields) {
      console.error(`Work item ${workItemId} not found or has no fields`);
      return null;
    }

    const fields = workItem.fields;
    
    const userStory: UserStoryDetails = {
      id: workItemId,
      title: fields['System.Title'] || 'No title',
      description: fields['System.Description'] || 'No description',
      acceptanceCriteria: fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || 'No acceptance criteria defined',
      state: fields['System.State'] || 'Unknown',
      priority: fields['Microsoft.VSTS.Common.Priority'] || 'Unknown',
      storyPoints: fields['Microsoft.VSTS.Scheduling.StoryPoints'] || 0,
      assignedTo: fields['System.AssignedTo']?.displayName || 'Unassigned',
      iteration: fields['System.IterationPath'] || 'No iteration',
      area: fields['System.AreaPath'] || 'No area',
      tags: fields['System.Tags'] ? fields['System.Tags'].split(';').map((tag: string) => tag.trim()) : []
    };

    return userStory;
    
  } catch (error: any) {
    console.error('❌ Failed to fetch work item:', error.message);
    return null;
  }
}

function cleanHtml(htmlContent: string): string {
  return htmlContent
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function promptUser(question: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer: string) => {
      rl.close();
      resolve(answer.toLowerCase().startsWith('y'));
    });
  });
}

function generateComprehensiveTestCases(story: UserStoryDetails): TestCase[] {
  const testCases: TestCase[] = [];
  const storyId = story.id;
  let testCaseCounter = 1;
  
  // Clean the acceptance criteria and description for analysis
  const cleanedTitle = cleanHtml(story.title);
  const cleanedDescription = cleanHtml(story.description);
  const cleanedAC = cleanHtml(story.acceptanceCriteria);
  
  // Analyze the story content to determine test case types
  const contentAnalysis = analyzeStoryContent(cleanedTitle, cleanedDescription, cleanedAC);
  
  // Generate test cases based on story analysis
  if (contentAnalysis.isUIRemoval) {
    // UI Removal/Hiding tests
    testCases.push({
      id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
      title: `Verify ${contentAnalysis.elementsToRemove[0] || 'UI Element'} is Not Displayed`,
      type: 'Functional',
      priority: 'Critical',
      preconditions: `User has access to ${contentAnalysis.pagePath || 'the application'} with appropriate permissions`,
      steps: [
        `Navigate to ${contentAnalysis.pagePath || 'the target page'}`,
        `Examine the page layout and UI elements`,
        `Verify that ${contentAnalysis.elementsToRemove[0] || 'the specified UI element'} is not visible`,
        `Confirm no traces of the removed element remain in the interface`
      ],
      expectedResult: `${contentAnalysis.elementsToRemove[0] || 'The specified UI element'} should not be displayed anywhere on the page`,
      mapsToAC: 'UI Element Removal',
      category: 'UI Validation'
    });
    testCaseCounter++;

    // Verify no references exist
    testCases.push({
      id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
      title: 'Verify No References to Removed Elements',
      type: 'Functional',
      priority: 'High',
      preconditions: `User has access to ${contentAnalysis.pagePath || 'the application'}`,
      steps: [
        'Navigate through all related pages and sections',
        'Check labels, help text, tooltips, and error messages',
        'Verify no references to removed functionality exist',
        'Confirm documentation and help content is updated'
      ],
      expectedResult: 'No references to the removed UI elements should exist anywhere in the application',
      mapsToAC: 'Reference Cleanup',
      category: 'Content Validation'
    });
    testCaseCounter++;
  }

  if (contentAnalysis.hasWorkflow) {
    // Workflow validation test
    testCases.push({
      id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
      title: `Verify ${contentAnalysis.workflowName || 'Application'} Workflow Functions Correctly`,
      type: 'Functional',
      priority: 'High',
      preconditions: 'User has appropriate permissions and test data is available',
      steps: contentAnalysis.workflowSteps.length > 0 ? contentAnalysis.workflowSteps : [
        'Navigate to the starting point of the workflow',
        'Execute each step of the process',
        'Verify each transition works correctly',
        'Confirm the final outcome is achieved'
      ],
      expectedResult: `The ${contentAnalysis.workflowName || 'workflow'} should complete successfully without errors`,
      mapsToAC: 'Workflow Validation',
      category: 'Process Validation'
    });
    testCaseCounter++;
  }

  // Configuration test (always include)
  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Configuration Changes Applied Correctly',
    type: 'Functional',
    priority: 'Medium',
    preconditions: 'User has administrative access to configuration settings',
    steps: [
      'Access the relevant configuration area',
      'Verify all changes specified in the story are applied',
      'Check that existing functionality remains intact',
      'Confirm no unintended side effects occur'
    ],
    expectedResult: 'All configuration changes should be properly applied without affecting other functionality',
    mapsToAC: 'Configuration Validation',
    category: 'Configuration'
  });
  testCaseCounter++;

  // Browser compatibility test
  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Cross-Browser Compatibility',
    type: 'Non-Functional',
    priority: 'Medium',
    preconditions: 'Multiple browsers available for testing (Chrome, Firefox, Edge, Safari)',
    steps: [
      'Test the functionality in Chrome browser',
      'Test the functionality in Firefox browser',
      'Test the functionality in Edge browser',
      'Compare behavior across browsers',
      'Verify consistent user experience'
    ],
    expectedResult: 'The functionality should work consistently across all supported browsers',
    mapsToAC: 'Cross-Browser Support',
    category: 'Compatibility'
  });
  testCaseCounter++;

  // Regression test
  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify No Regression in Related Functionality',
    type: 'Regression',
    priority: 'High',
    preconditions: 'Knowledge of related functionality and existing test cases',
    steps: [
      'Identify functionality related to the changes made',
      'Execute existing test cases for related features',
      'Verify no previously working functionality is broken',
      'Test edge cases and boundary conditions'
    ],
    expectedResult: 'All related functionality should continue to work as before the changes',
    mapsToAC: 'No Regression',
    category: 'Regression Testing'
  });

  return testCases;
}

function analyzeStoryContent(title: string, description: string, acceptanceCriteria: string): any {
  const content = `${title} ${description} ${acceptanceCriteria}`.toLowerCase();
  
  return {
    isUIRemoval: /remove|hide|not render|not display|do not render/.test(content),
    elementsToRemove: extractUIElements(content),
    hasWorkflow: /workflow|process|step|navigate|configuration/.test(content),
    workflowName: extractWorkflowName(content),
    workflowSteps: extractWorkflowSteps(acceptanceCriteria),
    pagePath: extractPagePath(acceptanceCriteria)
  };
}

function extractUIElements(content: string): string[] {
  const elements: string[] = [];
  
  // Look for checkbox patterns
  if (/checkbox|check box/.test(content)) {
    elements.push('checkbox');
  }
  
  // Look for label patterns
  if (/label/.test(content)) {
    elements.push('label');
  }
  
  // Look for specific element mentions
  const elementMatches = content.match(/"([^"]+)"/g);
  if (elementMatches) {
    elements.push(...elementMatches.map(match => match.replace(/"/g, '')));
  }
  
  return elements;
}

function extractWorkflowName(content: string): string {
  if (content.includes('import manager')) return 'Import Manager';
  if (content.includes('dashboard')) return 'Dashboard';
  if (content.includes('configuration')) return 'Configuration';
  return 'Application';
}

function extractWorkflowSteps(acceptanceCriteria: string): string[] {
  // Extract path-like instructions
  const pathMatch = acceptanceCriteria.match(/Path: (.+?)(?:\n|$)/i);
  if (pathMatch) {
    const path = pathMatch[1];
    return path.split('→').map(step => `Navigate to ${step.trim()}`);
  }
  return [];
}

function extractPagePath(acceptanceCriteria: string): string {
  const pathMatch = acceptanceCriteria.match(/Page\/Path: (.+?)(?:\n|$)/i);
  if (pathMatch) {
    return pathMatch[1].replace(/→/g, ' → ');
  }
  return '';
}

function generateExcelTestCases(story: UserStoryDetails, testCases: TestCase[]): string {
  const outputDir = path.join(__dirname, '..', 'generated-testcases');
  const templatePath = path.join(__dirname, '..', 'docs', 'Template VSTS (1).xlsx');
  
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
    
    // Clear existing data (keep headers in row 0)
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:J10');
    
    // Start from row 1 (0-indexed, so this is actually the second row)
    let currentRow = 1;
    
    testCases.forEach((testCase, testIndex) => {
      // First row for each test case: Title and metadata
      const titleCell = XLSX.utils.encode_cell({c: 0, r: currentRow}); // Column A
      const assignedToCell = XLSX.utils.encode_cell({c: 3, r: currentRow}); // Column D
      const stateCell = XLSX.utils.encode_cell({c: 4, r: currentRow}); // Column E
      const releaseCell = XLSX.utils.encode_cell({c: 5, r: currentRow}); // Column F
      const componentCell = XLSX.utils.encode_cell({c: 6, r: currentRow}); // Column G
      const automationCell = XLSX.utils.encode_cell({c: 7, r: currentRow}); // Column H
      const priorityCell = XLSX.utils.encode_cell({c: 8, r: currentRow}); // Column I
      const timeCell = XLSX.utils.encode_cell({c: 9, r: currentRow}); // Column J
      
      // Format title to match VSTS format: ID + Title
      const formattedTitle = `${story.id}  ${testCase.title}`;
      
      ws[titleCell] = { v: formattedTitle, t: 's' };
      ws[assignedToCell] = { v: story.assignedTo, t: 's' };
      ws[stateCell] = { v: story.state, t: 's' };
      ws[releaseCell] = { v: story.iteration, t: 's' };
      ws[componentCell] = { v: story.area, t: 's' };
      ws[automationCell] = { v: 'Planned', t: 's' };
      ws[priorityCell] = { v: testCase.priority, t: 's' };
      ws[timeCell] = { v: story.storyPoints, t: 'n' };
      
      currentRow++;
      
      // Add test steps - each step gets its own row
      testCase.steps.forEach((step) => {
        const actionCell = XLSX.utils.encode_cell({c: 1, r: currentRow}); // Column B (Step Action)
        const resultCell = XLSX.utils.encode_cell({c: 2, r: currentRow}); // Column C (Step Result)
        
        ws[actionCell] = { v: step, t: 's' };
        ws[resultCell] = { v: testCase.expectedResult, t: 's' };
        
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
    const excelFileName = `testcases_${story.id}_${timestamp}.xlsx`;
    const excelFilePath = path.join(outputDir, excelFileName);
    
    XLSX.writeFile(workbook, excelFilePath);
    
    console.log(`📊 Excel file saved: ${excelFilePath}`);
    return excelFilePath;

  } catch (error) {
    console.error('❌ Failed to generate Excel file:', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

function formatTestCasesAsMarkdown(story: UserStoryDetails, testCases: TestCase[]): string {
  let markdown = `# Test Cases for User Story ${story.id}\n\n`;
  markdown += `**Story Title**: ${story.title}\n`;
  markdown += `**Story Points**: ${story.storyPoints}\n`;
  markdown += `**Assigned To**: ${story.assignedTo}\n`;
  markdown += `**State**: ${story.state}\n\n`;

  markdown += `## Story Description\n${cleanHtml(story.description)}\n\n`;
  markdown += `## Acceptance Criteria\n${cleanHtml(story.acceptanceCriteria)}\n\n`;
  markdown += `## Generated Test Cases (${testCases.length} total)\n\n`;

  testCases.forEach(testCase => {
    markdown += `### ${testCase.id}: ${testCase.title}\n`;
    markdown += `- **Type**: ${testCase.type}\n`;
    markdown += `- **Priority**: ${testCase.priority}\n`;
    markdown += `- **Category**: ${testCase.category}\n`;
    if (testCase.preconditions) {
      markdown += `- **Preconditions**: ${testCase.preconditions}\n`;
    }
    markdown += `- **Test Steps**:\n`;
    testCase.steps.forEach((step, index) => {
      markdown += `  ${index + 1}. ${step}\n`;
    });
    markdown += `- **Expected Result**: ${testCase.expectedResult}\n`;
    markdown += `- **Maps to AC**: ${testCase.mapsToAC}\n\n`;
  });

  markdown += `---\n*Generated automatically on ${new Date().toLocaleString()}*\n`;
  return markdown;
}

async function saveAllFormats(story: UserStoryDetails, testCases: TestCase[], markdown: string): Promise<void> {
  const outputDir = path.join(__dirname, '..', 'generated-testcases');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = Date.now();

  // Save Markdown
  const mdFileName = `testcases_${story.id}_${timestamp}.md`;
  const mdFilePath = path.join(outputDir, mdFileName);
  fs.writeFileSync(mdFilePath, markdown, 'utf8');

  // Save JSON
  const jsonFileName = `testcases_${story.id}_${timestamp}.json`;
  const jsonFilePath = path.join(outputDir, jsonFileName);
  const jsonData = {
    story,
    testCases,
    generatedAt: new Date().toISOString(),
    totalTestCases: testCases.length
  };
  fs.writeFileSync(jsonFilePath, JSON.stringify(jsonData, null, 2), 'utf8');

  // Save Excel
  console.log('📊 Generating Excel test cases...');
  const excelFilePath = generateExcelTestCases(story, testCases);

  console.log(`✅ Test cases saved in all formats:`);
  console.log(`📄 Markdown: ${mdFilePath}`);
  console.log(`📊 JSON: ${jsonFilePath}`);
  console.log(`📈 Excel: ${excelFilePath}`);
}

async function main() {
  try {
    const args = process.argv.slice(2);
    const workItemId = args.find(arg => !arg.startsWith('--'));
    const isAutoMode = args.includes('--auto') || args.includes('-a');
    
    if (!workItemId) {
      console.log('Usage: npm run auto:testcases <work-item-id> [--auto]');
      console.log('Example: npm run auto:testcases 154746');
      console.log('Example: npm run auto:testcases 154746 --auto (full automation, no prompts)');
      process.exit(1);
    }

    const id = parseInt(workItemId);
    if (isNaN(id)) {
      console.error('Work item ID must be a number');
      process.exit(1);
    }

    console.log(`🔍 Fetching user story ${id} from Azure DevOps...`);
    
    const story = await fetchUserStory(id);
    
    if (!story) {
      console.error('❌ Failed to fetch user story details');
      process.exit(1);
    }

    console.log('✅ User story fetched successfully!');
    console.log(`📋 Story: ${story.title}`);
    console.log(`🎯 Story Points: ${story.storyPoints}`);
    console.log(`👤 Assigned To: ${story.assignedTo}`);
    console.log(`📊 State: ${story.state}\n`);

    const cleanedAC = cleanHtml(story.acceptanceCriteria);
    console.log('📝 Acceptance Criteria Preview:');
    console.log('═'.repeat(50));
    console.log(cleanedAC.substring(0, 300) + (cleanedAC.length > 300 ? '...' : ''));
    console.log('═'.repeat(50));

    console.log('\n🤖 Ready to automatically generate test cases!');
    let shouldGenerate = isAutoMode;
    
    if (!isAutoMode) {
      shouldGenerate = await promptUser('Do you want to proceed with automatic test case generation? (y/N): ');
    } else {
      console.log('🚀 Auto mode enabled - proceeding automatically...');
    }
    
    if (!shouldGenerate) {
      console.log('❌ Test case generation cancelled by user.');
      process.exit(0);
    }

    console.log('\n🚀 Generating test cases automatically...');
    
    const testCases = generateComprehensiveTestCases(story);
    
    console.log(`✅ Generated ${testCases.length} test cases!`);
    
    const categories = testCases.reduce((acc, tc) => {
      acc[tc.category] = (acc[tc.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    console.log('\n📊 Test Case Summary:');
    Object.entries(categories).forEach(([category, count]) => {
      console.log(`  - ${category}: ${count} test cases`);
    });

    const markdown = formatTestCasesAsMarkdown(story, testCases);
    
    let shouldSave = isAutoMode;
    
    if (!isAutoMode) {
      shouldSave = await promptUser('\nDo you want to save the generated test cases to files? (Y/n): ');
    } else {
      console.log('\n💾 Auto mode: Saving test cases automatically...');
    }
    
    if (shouldSave) {
      await saveAllFormats(story, testCases, markdown);
    }

    let shouldShow = false;
    
    if (!isAutoMode) {
      shouldShow = await promptUser('\nDo you want to see the generated test cases in the terminal? (y/N): ');
    }
    
    if (shouldShow) {
      console.log('\n📋 GENERATED TEST CASES:');
      console.log('═'.repeat(80));
      console.log(markdown);
      console.log('═'.repeat(80));
    }

    console.log('\n🎉 Test case generation completed successfully!');
    console.log('💡 You can now review, edit, and upload these test cases to Azure DevOps.');
    
  } catch (error) {
    console.error('❌ Script execution failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Unhandled error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});