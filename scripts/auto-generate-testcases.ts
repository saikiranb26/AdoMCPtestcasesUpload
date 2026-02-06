import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import * as XLSX from 'xlsx';
import * as azdev from 'azure-devops-node-api';
import { ensureMcpEnv, runMcpCommand, hasMcpCli } from './mcp-utils';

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

async function fetchUserStory(workItemId: number): Promise<UserStoryDetails | null> {
  try {
    console.log('🔍 Preparing MCP environment...');
    if (hasMcpCli()) {
      const { project, token, orgUrl } = ensureMcpEnv();
      console.log(`Organization URL: ${orgUrl}`);
      console.log(`Project: ${project}`);
      console.log(`MCP token length: ${token.length}`);

      const command = `mcp_ado_wit_get_work_item --project "${project}" --workItemId ${workItemId} --output json`;
      const output = runMcpCommand(command, `Fetching work item ${workItemId}`);
      const workItem = JSON.parse(output);

      const fields = workItem.fields || workItem?.value?.fields;
      if (!fields) {
        console.error(`Work item ${workItemId} not found or has no fields (MCP)`);
        return null;
      }

      const assignedTo =
        fields['System.AssignedTo']?.displayName ||
        fields['System.AssignedTo']?.uniqueName ||
        fields['System.AssignedTo'] ||
        'Unassigned';

      return {
        id: workItemId,
        title: fields['System.Title'] || 'No title',
        description: fields['System.Description'] || 'No description',
        acceptanceCriteria: fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || 'No acceptance criteria defined',
        state: fields['System.State'] || 'Unknown',
        priority: fields['Microsoft.VSTS.Common.Priority'] || 'Unknown',
        storyPoints: fields['Microsoft.VSTS.Scheduling.StoryPoints'] || 0,
        assignedTo,
        iteration: fields['System.IterationPath'] || 'No iteration',
        area: fields['System.AreaPath'] || 'No area',
        tags: fields['System.Tags'] ? fields['System.Tags'].split(';').map((tag: string) => tag.trim()) : []
      };
    }

    // Fallback to REST SDK
    const org = process.env.AZDO_ORG;
    const project = process.env.AZDO_PROJECT;
    const pat = process.env.AZDO_PAT;
    if (!org || !project || !pat) {
      throw new Error('Missing AZDO_ORG, AZDO_PROJECT, or AZDO_PAT for REST fallback');
    }

    console.log('⚙️  MCP CLI not found. Falling back to REST SDK...');
    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const witApi = await connection.getWorkItemTrackingApi();
    const workItem = await witApi.getWorkItem(workItemId, undefined, undefined, undefined);

    if (!workItem || !workItem.fields) {
      console.error(`Work item ${workItemId} not found or has no fields (REST)`);
      return null;
    }

    const fields = workItem.fields;
    const assignedTo =
      fields['System.AssignedTo']?.displayName ||
      fields['System.AssignedTo']?.uniqueName ||
      fields['System.AssignedTo'] ||
      'Unassigned';

    return {
      id: workItemId,
      title: fields['System.Title'] || 'No title',
      description: fields['System.Description'] || 'No description',
      acceptanceCriteria: fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || 'No acceptance criteria defined',
      state: fields['System.State'] || 'Unknown',
      priority: fields['Microsoft.VSTS.Common.Priority'] || 'Unknown',
      storyPoints: fields['Microsoft.VSTS.Scheduling.StoryPoints'] || 0,
      assignedTo,
      iteration: fields['System.IterationPath'] || 'No iteration',
      area: fields['System.AreaPath'] || 'No area',
      tags: fields['System.Tags'] ? fields['System.Tags'].split(';').map((tag: string) => tag.trim()) : []
    };
  } catch (error: any) {
    console.error('❌ Failed to fetch work item:', error.message);
    console.error('   Ensure MCP CLI or AZDO_* env vars are set.');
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

function analyzeStoryContent(title: string, description: string, acceptanceCriteria: string) {
  const allContent = `${title} ${description} ${acceptanceCriteria}`.toLowerCase();
  
  return {
    // Detect UI changes
    isUIRemoval: /remove|hide|not render|not display|do not render|don't render/i.test(allContent),
    isUIAddition: /add|create|new|display|show|render/i.test(allContent),
    
    // Detect data operations
    isDataFlow: /import|export|save|load|fetch|retrieve|store|database|process|data/i.test(allContent),
    
    // Detect configuration changes
    isConfiguration: /configuration|config|settings|setup|manage|admin|parameter/i.test(allContent),
    
    // Detect validation requirements
    hasValidation: /validate|verify|check|ensure|confirm|error|message/i.test(allContent),
    
    // Detect security/permissions
    hasPermissions: /permission|access|role|user|admin|authentication|authorization/i.test(allContent),
    
    // Detect workflow/navigation
    hasWorkflow: /workflow|navigate|step|process|path|page/i.test(allContent),
    
    // Extract specific elements
    uiElements: extractUIElements(allContent),
    navigationPaths: extractNavigationPaths(acceptanceCriteria),
    businessRules: extractBusinessRules(allContent),
    workflows: extractWorkflows(acceptanceCriteria)
  };
}

function extractUIElements(content: string): string[] {
  const elements: string[] = [];
  
  // Extract quoted elements
  const quoted = content.match(/"([^"]+)"/g);
  if (quoted) {
    elements.push(...quoted.map(q => q.replace(/"/g, '')));
  }
  
  // Look for common UI elements
  const uiTerms = ['checkbox', 'button', 'label', 'field', 'dropdown', 'widget', 'dialog', 'form', 'input', 'link'];
  uiTerms.forEach(term => {
    if (content.includes(term)) {
      elements.push(term);
    }
  });
  
  return [...new Set(elements)];
}

function extractNavigationPaths(acceptanceCriteria: string): string[] {
  const paths: string[] = [];
  
  const pathMatch = acceptanceCriteria.match(/(?:page\/path:|path:)\s*(.+?)(?:\n|definition)/i);
  if (pathMatch) {
    paths.push(pathMatch[1].replace(/→/g, ' → '));
  }
  
  return paths;
}

function extractBusinessRules(content: string): string[] {
  const rules: string[] = [];
  
  // Look for business rules patterns
  const rulePatterns = [
    /must\s+([^.!?\n]+)/gi,
    /should\s+([^.!?\n]+)/gi,
    /cannot\s+([^.!?\n]+)/gi,
    /only\s+([^.!?\n]+)/gi
  ];
  
  rulePatterns.forEach(pattern => {
    const matches = content.match(pattern);
    if (matches) {
      matches.forEach(match => {
        const rule = match.trim();
        if (rule.length > 10 && rule.length < 80) {
          rules.push(rule);
        }
      });
    }
  });
  
  return [...new Set(rules)].slice(0, 3);
}

function extractWorkflows(acceptanceCriteria: string): Array<{name: string, steps: string[]}> {
  const workflows: Array<{name: string, steps: string[]}> = [];
  
  const pathMatch = acceptanceCriteria.match(/(?:page\/path:|path:)\s*(.+?)(?:\n|definition)/i);
  if (pathMatch) {
    const pathString = pathMatch[1];
    const steps = pathString.split('→').map(s => s.trim()).filter(s => s.length > 0);
    
    if (steps.length > 1) {
      workflows.push({
        name: steps[steps.length - 1] || 'Main Process',
        steps: steps.map(step => `Navigate to ${step}`)
      });
    }
  }
  
  return workflows;
}

function generateComprehensiveTestCases(story: UserStoryDetails): TestCase[] {
  const testCases: TestCase[] = [];
  let testCounter = 1;
  
  const cleanTitle = cleanHtml(story.title);
  const cleanDescription = cleanHtml(story.description);
  const cleanAC = cleanHtml(story.acceptanceCriteria);
  
  console.log(`🔍 Analyzing story: "${cleanTitle}"`);
  console.log(`📊 Content analysis starting...`);
  
  const analysis = analyzeStoryContent(cleanTitle, cleanDescription, cleanAC);
  
  console.log(`✅ Found UI Elements: ${analysis.uiElements.join(', ') || 'None'}`);
  console.log(`✅ Found Navigation: ${analysis.navigationPaths.join(', ') || 'None'}`);
  console.log(`✅ Found Business Rules: ${analysis.businessRules.length}`);
  
  // Primary functionality test cases
  if (analysis.isUIRemoval) {
    analysis.uiElements.forEach(element => {
      testCases.push({
        id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
        title: `Verify ${element} Element is Removed`,
        type: 'Functional',
        priority: 'Critical',
        preconditions: `User has access to the application and the page containing the ${element}`,
        steps: [
          `Navigate to ${analysis.navigationPaths[0] || 'the target page'}`,
          `Search for the ${element} element on the page`,
          `Verify the ${element} is not visible`,
          `Check that no empty spaces or layout issues exist where ${element} was located`,
          `Verify no references to ${element} exist in tooltips, help text, or error messages`
        ],
        expectedResult: `The ${element} should be completely removed from the page with no visual remnants or references`,
        mapsToAC: `UI Element Removal: ${element}`,
        category: 'UI Validation'
      });
    });
    
    // Layout validation after removal
    testCases.push({
      id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
      title: 'Verify Page Layout After Element Removal',
      type: 'Functional',
      priority: 'High',
      preconditions: 'User has access to the updated page',
      steps: [
        `Navigate to ${analysis.navigationPaths[0] || 'the target page'}`,
        'Examine the overall page layout and alignment',
        'Verify no empty gaps or misaligned elements exist',
        'Check that remaining elements are properly positioned',
        'Confirm visual consistency with application design standards'
      ],
      expectedResult: 'Page layout should be clean, properly aligned, and visually consistent after element removal',
      mapsToAC: 'Layout Integrity',
      category: 'UI Design'
    });
  }

  // Workflow test cases
  if (analysis.hasWorkflow && analysis.workflows.length > 0) {
    analysis.workflows.forEach(workflow => {
      testCases.push({
        id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
        title: `Verify ${workflow.name} Workflow Functionality`,
        type: 'Integration',
        priority: 'High',
        preconditions: 'User has appropriate permissions and test data is available',
        steps: [
          ...workflow.steps,
          'Verify each navigation step works correctly',
          'Confirm functionality at each step',
          'Verify end-to-end process completion'
        ],
        expectedResult: `The ${workflow.name} workflow should function correctly from start to finish`,
        mapsToAC: `Workflow: ${workflow.name}`,
        category: 'Process Flow'
      });
    });
  }

  // Business rules validation
  if (analysis.businessRules.length > 0) {
    analysis.businessRules.forEach((rule, index) => {
      testCases.push({
        id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
        title: `Verify Business Rule: ${rule.substring(0, 50)}...`,
        type: 'Functional',
        priority: 'High',
        preconditions: 'System is configured with appropriate test data',
        steps: [
          'Set up test conditions to validate the business rule',
          'Execute the action that should trigger the rule',
          'Verify the rule is properly enforced',
          'Test edge cases related to the rule',
          'Confirm rule behavior under various conditions'
        ],
        expectedResult: `Business rule "${rule}" should be consistently enforced`,
        mapsToAC: `Business Rule ${index + 1}`,
        category: 'Business Logic'
      });
    });
  }

  // Data validation test
  if (analysis.isDataFlow) {
    testCases.push({
      id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
      title: 'Verify Data Integrity and Processing',
      type: 'Functional',
      priority: 'High',
      preconditions: 'Test data is prepared and database is accessible',
      steps: [
        'Input or import test data through the interface',
        'Process the data according to the requirements',
        'Verify data is saved correctly',
        'Check data integrity in backend systems',
        'Confirm data relationships are maintained'
      ],
      expectedResult: 'All data should be processed correctly and maintain integrity throughout the system',
      mapsToAC: 'Data Processing',
      category: 'Data Management'
    });
  }

  // Permission and access control test
  if (analysis.hasPermissions) {
    testCases.push({
      id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
      title: 'Verify Access Control and Permissions',
      type: 'Security',
      priority: 'High',
      preconditions: 'Multiple user accounts with different permission levels are available',
      steps: [
        'Login with user having appropriate permissions',
        'Verify user can access all required functionality',
        'Login with user having limited permissions',
        'Verify access restrictions are properly enforced',
        'Test unauthorized access attempts and verify proper blocking'
      ],
      expectedResult: 'Access control should work correctly based on user permission levels',
      mapsToAC: 'Security and Permissions',
      category: 'Security'
    });
  }

  // Negative testing
  testCases.push({
    id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
    title: 'Verify Error Handling and Edge Cases',
    type: 'Negative',
    priority: 'Medium',
    preconditions: 'System is accessible and various test scenarios can be executed',
    steps: [
      'Test with invalid input data',
      'Test with missing required information',
      'Test system behavior under error conditions',
      'Verify appropriate error messages are displayed',
      'Confirm system recovers gracefully from errors'
    ],
    expectedResult: 'System should handle all error conditions gracefully with appropriate user feedback',
    mapsToAC: 'Error Handling',
    category: 'Error Handling'
  });

  // Performance test
  testCases.push({
    id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
    title: 'Verify Performance and Response Times',
    type: 'Performance',
    priority: 'Medium',
    preconditions: 'System is under normal load and performance monitoring tools are available',
    steps: [
      'Execute key functionality multiple times',
      'Measure response times for critical operations',
      'Monitor system resource usage',
      'Test with varying load conditions',
      'Verify performance meets acceptable standards'
    ],
    expectedResult: 'All operations should complete within acceptable time limits without performance degradation',
    mapsToAC: 'Performance Requirements',
    category: 'Performance'
  });

  // Cross-browser compatibility
  testCases.push({
    id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
    title: 'Verify Cross-Browser Compatibility',
    type: 'Compatibility',
    priority: 'Medium',
    preconditions: 'Multiple browsers are available (Chrome, Firefox, Edge, Safari)',
    steps: [
      'Test functionality in Google Chrome',
      'Test functionality in Mozilla Firefox',
      'Test functionality in Microsoft Edge',
      'Compare visual appearance and behavior across browsers',
      'Verify all features work consistently'
    ],
    expectedResult: 'Functionality should work consistently across all supported browsers',
    mapsToAC: 'Browser Compatibility',
    category: 'Compatibility'
  });

  // Regression testing
  testCases.push({
    id: `TC_${story.id}_${String(testCounter++).padStart(3, '0')}`,
    title: 'Verify No Regression in Existing Functionality',
    type: 'Regression',
    priority: 'High',
    preconditions: 'Existing functionality is known and baseline tests are available',
    steps: [
      'Identify existing functionality that might be affected',
      'Execute regression test suite for related features',
      'Verify core application functionality remains intact',
      'Test integration points and data flows',
      'Confirm no unexpected side effects occur'
    ],
    expectedResult: 'All existing functionality should continue to work without any regression',
    mapsToAC: 'Regression Prevention',
    category: 'Regression Testing'
  });

  console.log(`✅ Generated ${testCases.length} comprehensive test cases dynamically`);
  console.log(`📋 Test cases summary for story ${story.id}:`);
  testCases.forEach((tc, index) => {
    console.log(`   ${index + 1}. ${tc.id} - ${tc.category}: ${tc.title.substring(0, 60)}...`);
  });
  
  return testCases;
}

function generateExcelTestCases(story: UserStoryDetails, testCases: TestCase[]): string {
  const outputDir = path.join(__dirname, '..', 'generated-testcases');
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  try {
    console.log(`📋 Creating fresh Excel workbook for story ${story.id}...`);
    console.log(`📊 Generating ${testCases.length} test cases for: "${cleanHtml(story.title)}"`);
    
    // Always create a fresh workbook to avoid any cached data
    const workbook: XLSX.WorkBook = XLSX.utils.book_new();

    // Create header row matching template format
    const excelData = [
      [
        'Title',
        'Step Action',
        'Step Result', 
        'Assigned to',
        'State',
        'Product Release',
        'Component',
        'Automation Status',
        'New priority',
        'Estimated Manual testing time'
      ]
    ];

    // Format assignedTo with email format if available
    const formatAssignedTo = (assignedTo: string) => {
      if (assignedTo && assignedTo.includes('@')) {
        return assignedTo;
      } else if (assignedTo) {
        // Try to format it properly - you may need to adjust this based on your data
        const namePart = assignedTo.includes('<') ? assignedTo.split('<')[0].trim() : assignedTo;
        const emailPart = assignedTo.includes('<') ? assignedTo.split('<')[1].replace('>', '').trim() : '';
        
        if (emailPart) {
          return `${namePart} <${emailPart}>`;
        } else {
          // If no email, use a default format
          return `${namePart} <${namePart.toLowerCase().replace(/\s+/g, '.')}@trintech.com>`;
        }
      }
      return 'Unassigned <unassigned@trintech.com>';
    };

    const formattedAssignedTo = formatAssignedTo(story.assignedTo || '');

    // Add each test case with multiple rows for steps (matching template format)
    console.log(`📝 Processing test cases for Excel generation:`);
    testCases.forEach((testCase, index) => {
      console.log(`   ${index + 1}. ${testCase.id}: ${testCase.title}`);
      
      // Create dynamic title with story ID and clean story title
      const cleanStoryTitle = cleanHtml(story.title);
      const testCaseTitle = `${story.id} ${cleanStoryTitle} - ${testCase.title}`;
      
      // First row with test case title and metadata
      excelData.push([
        testCaseTitle,
        '', // Empty Step Action for title row
        '', // Empty Step Result for title row
        formattedAssignedTo,
        story.state || 'Design',
        'Cadency Dallas', // Default product release
        'Match Angular Client', // Default component - you can make this dynamic
        'Planned', // Default automation status
        testCase.priority || 'High',
        '5' // Default estimated time - you can make this dynamic based on test complexity
      ]);

      // Add preconditions if they exist
      if (testCase.preconditions && testCase.preconditions !== 'None specified') {
        excelData.push([
          '', // Empty title for step rows
          `Preconditions: ${testCase.preconditions}`,
          'System is ready for testing',
          '', '', '', '', '', '', ''
        ]);
      }

      // Add each test step as separate rows
      testCase.steps.forEach((step, stepIndex) => {
        excelData.push([
          '', // Empty title for step rows
          `${stepIndex + 1}. ${step}`,
          stepIndex === testCase.steps.length - 1 ? testCase.expectedResult : 'Step completed successfully',
          '', '', '', '', '', '', ''
        ]);
      });

      // Add final expected result if not already added
      if (testCase.steps.length > 1) {
        excelData.push([
          '', // Empty title for step rows
          'Verify final test outcome',
          testCase.expectedResult,
          '', '', '', '', '', '', ''
        ]);
      }
    });

    // Create worksheet from the data
    const worksheet = XLSX.utils.aoa_to_sheet(excelData);
    
    // Set column widths matching template format
    const colWidths = [
      { wch: 80 }, // Title
      { wch: 90 }, // Step Action  
      { wch: 90 }, // Step Result
      { wch: 35 }, // Assigned to
      { wch: 15 }, // State
      { wch: 20 }, // Product Release
      { wch: 25 }, // Component
      { wch: 20 }, // Automation Status
      { wch: 15 }, // New priority
      { wch: 30 }  // Estimated Manual testing time
    ];
    worksheet['!cols'] = colWidths;

    // Add the worksheet to workbook with a clear sheet name
    const sheetName = `TestCases_${story.id}`;
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    // Generate unique filename
    const timestamp = Date.now();
    const excelFileName = `TestCases_${story.id}_${timestamp}.xlsx`;
    const excelFilePath = path.join(outputDir, excelFileName);
    
    // Write the file
    XLSX.writeFile(workbook, excelFilePath);
    
    const cleanStoryTitle = cleanHtml(story.title);
    console.log(`✅ Excel file successfully created with ${testCases.length} test cases`);
    console.log(`📊 File location: ${excelFilePath}`);
    console.log(`📋 Sheet name: ${sheetName}`);
    console.log(`👤 Assigned to: ${formattedAssignedTo}`);
    console.log(`📝 Story title: ${cleanStoryTitle}`);
    
    return excelFilePath;

  } catch (error) {
    console.error('❌ Failed to generate Excel file:', error instanceof Error ? error.message : String(error));
    console.error('❌ Error details:', error);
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

    console.log('\n🤖 Ready to generate dynamic test cases!');
    let shouldGenerate = isAutoMode;
    
    if (!isAutoMode) {
      shouldGenerate = await promptUser('Do you want to proceed with dynamic test case generation? (y/N): ');
    } else {
      console.log('🚀 Auto mode enabled - proceeding automatically...');
    }
    
    if (!shouldGenerate) {
      console.log('❌ Test case generation cancelled by user.');
      process.exit(0);
    }

    console.log('\n🚀 Generating comprehensive test cases dynamically...');
    
    const testCases = generateComprehensiveTestCases(story);
    
    console.log(`✅ Generated ${testCases.length} test cases!`);
    
    const categories = testCases.reduce((acc, tc) => {
      acc[tc.category] = (acc[tc.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    console.log('\n📊 Test Case Summary by Category:');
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

    console.log('\n🎉 Dynamic test case generation completed successfully!');
    console.log('💡 All test cases are now customized for this specific user story.');
    
  } catch (error) {
    console.error('❌ Script execution failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main().catch(error => {
  console.error('❌ Unhandled error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
