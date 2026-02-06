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
  steps: { action: string; result: string; }[];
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

function generateTestCases(story: UserStoryDetails): TestCase[] {
  const testCases: TestCase[] = [];
  const storyId = story.id;
  let testCaseCounter = 1;

  // Access control test case for blocking URLs
  testCases.push({
    id: `${storyId}_TC_${String(testCaseCounter).padStart(3, '0')}`,
    title: `${storyId}  Block access to URLs for users with no permission - legacy pages`,
    type: 'Security',
    priority: 'High',
    preconditions: 'User without proper permissions is logged into the system',
    steps: [
      { action: 'Login as a user without permission to access legacy pages', result: 'User is successfully logged in' },
      { action: 'Navigate to a legacy page URL directly via browser address bar', result: 'System blocks access and displays appropriate error message' },
      { action: 'Verify error message is clear and indicates lack of permission', result: 'Error message clearly states user does not have permission to access this page' },
      { action: 'Attempt to access legacy page through internal links or navigation', result: 'All access attempts are blocked consistently' }
    ],
    expectedResult: 'User without proper permissions cannot access legacy pages through any method',
    mapsToAC: 'Block access to URLs for users with no permission',
    category: 'Access Control'
  });
  testCaseCounter++;

  // Positive test case for users with permissions
  testCases.push({
    id: `${storyId}_TC_${String(testCaseCounter).padStart(3, '0')}`,
    title: `${storyId}  Allow access to URLs for users with proper permission - legacy pages`,
    type: 'Security',
    priority: 'High',
    preconditions: 'User with proper permissions is logged into the system',
    steps: [
      { action: 'Login as a user with permission to access legacy pages', result: 'User is successfully logged in' },
      { action: 'Navigate to a legacy page URL directly via browser address bar', result: 'User successfully accesses the legacy page' },
      { action: 'Verify page content loads correctly and all functionality works', result: 'Legacy page displays properly with full functionality' },
      { action: 'Test navigation between legacy pages', result: 'User can navigate freely between permitted legacy pages' }
    ],
    expectedResult: 'User with proper permissions can access and use legacy pages normally',
    mapsToAC: 'URLs should be blocked for users without proper permissions',
    category: 'Access Control'
  });
  testCaseCounter++;

  // Configuration validation test
  testCases.push({
    id: `${storyId}_TC_${String(testCaseCounter).padStart(3, '0')}`,
    title: `${storyId}  Verify permission configuration for legacy page access`,
    type: 'Configuration',
    priority: 'Medium',
    preconditions: 'Administrative access to permission configuration system',
    steps: [
      { action: 'Access permission configuration for legacy pages', result: 'Configuration interface is accessible' },
      { action: 'Verify permission settings for legacy page access are properly configured', result: 'Permission settings match security requirements' },
      { action: 'Test permission changes take effect immediately', result: 'Permission changes are applied without system restart' },
      { action: 'Verify audit logging of permission checks', result: 'All permission checks are logged for security audit' }
    ],
    expectedResult: 'Permission configuration works correctly and changes are properly audited',
    mapsToAC: 'Block access to URLs for users with no permission',
    category: 'Configuration'
  });
  testCaseCounter++;

  // Edge case and error handling
  testCases.push({
    id: `${storyId}_TC_${String(testCaseCounter).padStart(3, '0')}`,
    title: `${storyId}  Handle edge cases and error scenarios for URL access blocking`,
    type: 'Negative',
    priority: 'Medium',
    preconditions: 'Various test scenarios and user configurations available',
    steps: [
      { action: 'Test with session timeout during legacy page access attempt', result: 'System properly handles timeout and blocks access' },
      { action: 'Test with malformed URLs or injection attempts', result: 'System securely handles malformed requests' },
      { action: 'Verify behavior with cached pages or browser back button', result: 'Access remains blocked through all navigation methods' },
      { action: 'Test concurrent permission changes during access attempts', result: 'System handles concurrent changes gracefully' }
    ],
    expectedResult: 'All edge cases are handled securely with proper error messages',
    mapsToAC: 'URLs should be blocked for users without proper permissions',
    category: 'Error Handling'
  });

  return testCases;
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
    
    // Clear existing data (keep headers)
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1:J10');
    
    // Start from row 1 (0-indexed, so this is actually the second row)
    let currentRow = 1;
    
    testCases.forEach((testCase) => {
      // First row for each test case: Title and metadata
      const titleCell = XLSX.utils.encode_cell({c: 0, r: currentRow}); // Column A
      const assignedToCell = XLSX.utils.encode_cell({c: 3, r: currentRow}); // Column D
      const stateCell = XLSX.utils.encode_cell({c: 4, r: currentRow}); // Column E
      const releaseCell = XLSX.utils.encode_cell({c: 5, r: currentRow}); // Column F
      const componentCell = XLSX.utils.encode_cell({c: 6, r: currentRow}); // Column G
      const automationCell = XLSX.utils.encode_cell({c: 7, r: currentRow}); // Column H
      const priorityCell = XLSX.utils.encode_cell({c: 8, r: currentRow}); // Column I
      const timeCell = XLSX.utils.encode_cell({c: 9, r: currentRow}); // Column J
      
      ws[titleCell] = { v: testCase.title, t: 's' };
      ws[assignedToCell] = { v: story.assignedTo, t: 's' };
      ws[stateCell] = { v: story.state, t: 's' };
      ws[releaseCell] = { v: story.iteration, t: 's' };
      ws[componentCell] = { v: story.area, t: 's' };
      ws[automationCell] = { v: 'Planned', t: 's' };
      ws[priorityCell] = { v: testCase.priority, t: 's' };
      ws[timeCell] = { v: story.storyPoints, t: 'n' };
      
      currentRow++;
      
      // Add test steps
      testCase.steps.forEach((step) => {
        const actionCell = XLSX.utils.encode_cell({c: 1, r: currentRow}); // Column B
        const resultCell = XLSX.utils.encode_cell({c: 2, r: currentRow}); // Column C
        
        ws[actionCell] = { v: step.action, t: 's' };
        ws[resultCell] = { v: step.result, t: 's' };
        
        currentRow++;
      });
      
      // Add a blank row between test cases for better readability
      currentRow++;
    });
    
    // Update the range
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

function cleanHtml(htmlString: string): string {
  return htmlString.replace(/<[^>]*>/g, '').trim();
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
      markdown += `  ${index + 1}. **Action**: ${step.action}\n`;
      markdown += `     **Expected Result**: ${step.result}\n`;
    });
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
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('❌ Please provide a work item ID');
    console.error('Usage: npx ts-node generate-correct-template-testcases.ts <work-item-id>');
    process.exit(1);
  }

  const workItemId = parseInt(args[0]);
  if (isNaN(workItemId)) {
    console.error('❌ Invalid work item ID. Please provide a numeric ID.');
    process.exit(1);
  }

  console.log(`🚀 Starting test case generation for work item ${workItemId}...\n`);

  const story = await fetchUserStory(workItemId);
  if (!story) {
    console.error('❌ Failed to fetch user story. Exiting.');
    process.exit(1);
  }

  console.log(`✅ Successfully fetched story: "${story.title}"\n`);

  const testCases = generateTestCases(story);
  console.log(`📝 Generated ${testCases.length} test cases\n`);

  const markdown = formatTestCasesAsMarkdown(story, testCases);
  
  await saveAllFormats(story, testCases, markdown);
  
  console.log('\n🎉 Test case generation completed successfully!');
}

if (require.main === module) {
  main().catch(error => {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  });
}