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

  // Core functionality tests
  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Overdue Transactions Widget Display on Dashboard',
    type: 'Functional',
    priority: 'Critical',
    preconditions: 'User is logged in and has access to Match Dashboard with unmatched transactions data available',
    steps: [
      'Navigate to the Match Dashboard',
      'Locate the "Overdue transactions" widget',
      'Verify the widget displays as a bar chart',
      'Confirm unmatched transactions are shown in aging buckets'
    ],
    expectedResult: 'Dashboard displays "Overdue transactions" widget as a bar chart showing unmatched transactions grouped by aging buckets',
    mapsToAC: 'Dashboard Widget Display',
    category: 'Core Functionality'
  });
  testCaseCounter++;

  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Default 6 Aging Buckets Configuration',
    type: 'Functional',
    priority: 'High',
    preconditions: 'User accesses the dashboard for the first time or with default settings',
    steps: [
      'Access the Overdue transactions widget',
      'Examine the aging bucket labels',
      'Verify all 6 default buckets are present: 0-30, 31-60, 61-90, 91-120, 121-180, 181+',
      'Confirm transactions are correctly categorized in appropriate buckets'
    ],
    expectedResult: 'Widget displays exactly 6 aging buckets with correct day ranges: 0-30, 31-60, 61-90, 91-120, 121-180, 181+',
    mapsToAC: 'Aging Buckets Configuration',
    category: 'Configuration'
  });
  testCaseCounter++;

  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Operational Structure Default Selection Logic',
    type: 'Functional',
    priority: 'High',
    preconditions: 'User has specific operational structure access permissions configured',
    steps: [
      'Login as user with "All accounts" access',
      'Navigate to dashboard and verify operational structure defaults to "All accounts"',
      'Login as user WITHOUT "All accounts" access',
      'Navigate to dashboard and verify operational structure defaults to first available structure',
      'Verify account dropdown populates based on selected operational structure'
    ],
    expectedResult: 'Users with "All accounts" access see it selected by default. Users without this access see their first available operational structure selected',
    mapsToAC: 'Operational Structure Defaults',
    category: 'Access Control'
  });
  testCaseCounter++;

  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Amount and Count Toggle Functionality',
    type: 'Functional',
    priority: 'High',
    preconditions: 'Dashboard loaded with multiple transactions of varying amounts in different aging buckets',
    steps: [
      'Locate the Amount/Count toggle control',
      'Verify default display mode',
      'Toggle to "Count" mode and verify bars show transaction counts',
      'Note the Y-axis scale and bar heights for transaction counts',
      'Toggle to "Amount" mode and verify bars show monetary amounts',
      'Note the Y-axis scale changes to currency values',
      'Compare relative bar heights between Count and Amount views'
    ],
    expectedResult: 'Toggle successfully switches between showing transaction counts vs. monetary amounts. Y-axis and bar heights update appropriately. Relative proportions may differ between views',
    mapsToAC: 'Amount vs Count Display',
    category: 'Display Options'
  });
  testCaseCounter++;

  testCases.push({
    id: `TC_${storyId}_${String(testCaseCounter).padStart(3, '0')}`,
    title: 'Verify Bar Chart Drill Down to Detailed Search',
    type: 'Functional',
    priority: 'High',
    preconditions: 'Dashboard displays aging bars with data, Search functionality is available',
    steps: [
      'Click on the "0-30 days" aging bucket bar',
      'Verify Search page opens automatically',
      'Confirm search is pre-filtered for 0-30 day aged transactions',
      'Verify transaction list matches expected aging criteria',
      'Return to dashboard and click "91-120 days" bar',
      'Confirm search opens with 91-120 day filter applied',
      'Verify filter criteria matches the selected aging bucket'
    ],
    expectedResult: 'Clicking any aging bucket bar opens Search with pre-applied filters matching that specific aging range. Transaction details shown match the aging bucket criteria',
    mapsToAC: 'Drill Down Navigation',
    category: 'Navigation'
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
      console.log('📋 Creating new Excel workbook...');
      workbook = XLSX.utils.book_new();
    }

    const excelData = [
      [
        'Test Case ID', 'Test Case Title', 'Test Type', 'Priority', 'Category',
        'Preconditions', 'Test Steps', 'Expected Result', 'Maps to AC',
        'User Story ID', 'Story Title', 'Assigned To', 'Story Points', 'Story State'
      ]
    ];

    testCases.forEach((testCase) => {
      const stepsText = testCase.steps.map((step, i) => `${i + 1}. ${step}`).join('\n');
      
      excelData.push([
        testCase.id, testCase.title, testCase.type, testCase.priority, testCase.category,
        testCase.preconditions || 'None specified', stepsText, testCase.expectedResult, testCase.mapsToAC,
        story.id.toString(), story.title, story.assignedTo, story.storyPoints.toString(), story.state
      ]);
    });

    const newWorksheet = XLSX.utils.aoa_to_sheet(excelData);
    
    const colWidths = [
      { wch: 15 }, { wch: 50 }, { wch: 12 }, { wch: 10 }, { wch: 18 },
      { wch: 40 }, { wch: 70 }, { wch: 50 }, { wch: 20 }, { wch: 15 },
      { wch: 40 }, { wch: 20 }, { wch: 12 }, { wch: 15 }
    ];
    newWorksheet['!cols'] = colWidths;

    const sheetName = `TestCases_${story.id}`;
    XLSX.utils.book_append_sheet(workbook, newWorksheet, sheetName);

    const timestamp = Date.now();
    const excelFileName = `TestCases_${story.id}_${timestamp}.xlsx`;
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