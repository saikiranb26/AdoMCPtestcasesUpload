import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

interface TestCase {
  id: string;
  title: string;
  type: 'Functional' | 'Integration' | 'UI' | 'API' | 'Performance' | 'Security';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  preconditions: string[];
  steps: string[];
  expectedResults: string;
  testData?: string;
  acceptanceCriteria: string[];
}

interface TestSuite {
  storyId: number;
  storyTitle: string;
  sprint: string;
  testCases: TestCase[];
  coverageMatrix: { [key: string]: string[] };
}

function getEnv(name: string, required = true): string | undefined {
  const v = process.env[name];
  if (!v && required) {
    console.error(`Missing required env var: ${name}`);
  }
  return v;
}

async function createTestCaseInADO(testCase: TestCase, storyId: number): Promise<number | null> {
  const org = getEnv('AZDO_ORG');
  const project = getEnv('AZDO_PROJECT');
  const pat = getEnv('AZDO_PAT');

  if (!org || !project || !pat) {
    return null;
  }

  const authHandler = azdev.getPersonalAccessTokenHandler(pat);
  const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);

  try {
    const witApi = await connection.getWorkItemTrackingApi();

    // Prepare test case fields
    const testCaseFields: { [key: string]: any } = {
      'System.WorkItemType': 'Test Case',
      'System.Title': testCase.title,
      'Microsoft.VSTS.TCM.Steps': formatTestSteps(testCase),
      'Microsoft.VSTS.Common.Priority': mapPriority(testCase.priority),
      'System.Description': formatTestDescription(testCase),
      'System.Tags': testCase.type
    };

    // Create work item operations
    const operations = Object.entries(testCaseFields).map(([field, value]) => ({
      op: 'add',
      path: `/fields/${field}`,
      value: value
    }));

    // Create the test case
    const workItem = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
    
    if (workItem && workItem.id) {
      console.log(`✅ Created test case: ${testCase.id} - ${testCase.title} (ADO ID: ${workItem.id})`);
      
      // Link to user story
      if (storyId) {
        await linkTestCaseToStory(workItem.id, storyId, witApi);
      }
      
      return workItem.id;
    }

    return null;
  } catch (error: any) {
    console.error(`❌ Failed to create test case ${testCase.id}:`, error.message);
    return null;
  }
}

async function linkTestCaseToStory(testCaseId: number, storyId: number, witApi: any) {
  try {
    const linkOperation = {
      op: 'add',
      path: '/relations/-',
      value: {
        rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
        url: `https://dev.azure.com/${getEnv('AZDO_ORG')}/_apis/wit/workItems/${storyId}`
      }
    };

    await witApi.updateWorkItem([linkOperation], testCaseId);
    console.log(`🔗 Linked test case ${testCaseId} to story ${storyId}`);
  } catch (error: any) {
    console.error(`❌ Failed to link test case to story:`, error.message);
  }
}

function formatTestSteps(testCase: TestCase): string {
  let stepsXml = '<steps id="0" last="' + testCase.steps.length + '">';
  
  testCase.steps.forEach((step, index) => {
    stepsXml += `
      <step id="${index + 1}" type="ActionStep">
        <parameterizedString isformatted="true">
          <DIV>
            <P>${step}</P>
          </DIV>
        </parameterizedString>
        <parameterizedString isformatted="true">
          <DIV>
            <P>${index === testCase.steps.length - 1 ? testCase.expectedResults : 'Step completed successfully'}</P>
          </DIV>
        </parameterizedString>
        <description/>
      </step>`;
  });
  
  stepsXml += '</steps>';
  return stepsXml;
}

function formatTestDescription(testCase: TestCase): string {
  let description = `<div><strong>Test Type:</strong> ${testCase.type}</div>`;
  description += `<div><strong>Priority:</strong> ${testCase.priority}</div>`;
  
  if (testCase.preconditions.length > 0) {
    description += '<div><strong>Preconditions:</strong><ul>';
    testCase.preconditions.forEach(condition => {
      description += `<li>${condition}</li>`;
    });
    description += '</ul></div>';
  }

  if (testCase.testData) {
    description += `<div><strong>Test Data:</strong> ${testCase.testData}</div>`;
  }

  description += '<div><strong>Acceptance Criteria Covered:</strong> ' + testCase.acceptanceCriteria.join(', ') + '</div>';
  
  return description;
}

function mapPriority(priority: string): number {
  switch (priority) {
    case 'Critical': return 1;
    case 'High': return 2;
    case 'Medium': return 3;
    case 'Low': return 4;
    default: return 3;
  }
}

function generateTestSuiteReport(testSuite: TestSuite): string {
  let report = `# Test Cases Generated for Story ${testSuite.storyId}\n\n`;
  report += `**Story Title:** ${testSuite.storyTitle}\n`;
  report += `**Sprint:** ${testSuite.sprint}\n`;
  report += `**Generated:** ${new Date().toLocaleString()}\n`;
  report += `**Total Test Cases:** ${testSuite.testCases.length}\n\n`;

  // Test case summary
  report += '## Test Case Summary\n\n';
  report += '| Test ID | Title | Type | Priority |\n';
  report += '|---------|-------|------|----------|\n';
  
  testSuite.testCases.forEach(tc => {
    report += `| ${tc.id} | ${tc.title} | ${tc.type} | ${tc.priority} |\n`;
  });

  // Coverage matrix
  report += '\n## Coverage Matrix\n\n';
  report += '| Acceptance Criteria | Test Cases | Coverage Types |\n';
  report += '|-------------------|------------|----------------|\n';
  
  Object.entries(testSuite.coverageMatrix).forEach(([ac, testIds]) => {
    const coverageTypes = testSuite.testCases
      .filter(tc => testIds.includes(tc.id))
      .map(tc => tc.type)
      .filter((type, index, array) => array.indexOf(type) === index)
      .join(', ');
    
    report += `| ${ac} | ${testIds.join(', ')} | ${coverageTypes} |\n`;
  });

  // Detailed test cases
  report += '\n## Detailed Test Cases\n\n';
  testSuite.testCases.forEach(tc => {
    report += `### ${tc.id}: ${tc.title}\n`;
    report += `- **Type:** ${tc.type}\n`;
    report += `- **Priority:** ${tc.priority}\n`;
    report += `- **Preconditions:**\n`;
    tc.preconditions.forEach(condition => {
      report += `  - ${condition}\n`;
    });
    report += `- **Test Steps:**\n`;
    tc.steps.forEach((step, index) => {
      report += `  ${index + 1}. ${step}\n`;
    });
    report += `- **Expected Results:** ${tc.expectedResults}\n`;
    if (tc.testData) {
      report += `- **Test Data:** ${tc.testData}\n`;
    }
    report += `- **Maps to AC:** ${tc.acceptanceCriteria.join(', ')}\n\n`;
  });

  return report;
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  if (command === 'upload' && args[1]) {
    // Upload test cases to Azure DevOps
    const filePath = args[1];
    const storyId = args[2] ? parseInt(args[2]) : null;
    
    if (!fs.existsSync(filePath)) {
      console.error(`Test suite file not found: ${filePath}`);
      process.exit(1);
    }
    
    console.log(`📤 Uploading test cases from ${filePath} to Azure DevOps...`);
    
    const testSuite: TestSuite = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    let successCount = 0;
    
    for (const testCase of testSuite.testCases) {
      const adoId = await createTestCaseInADO(testCase, storyId || testSuite.storyId);
      if (adoId) {
        successCount++;
      }
    }
    
    console.log(`\n🎉 Successfully uploaded ${successCount}/${testSuite.testCases.length} test cases to Azure DevOps`);
    
  } else {
    console.log('Usage:');
    console.log('  npm run generate:testcases upload <test-suite-file.json> [story-id]');
    console.log('');
    console.log('Example:');
    console.log('  npm run generate:testcases upload test-suite-12345.json 12345');
    console.log('');
    console.log('Note: Test suite JSON files are typically generated by GitHub Copilot');
    console.log('      using the generate-testcases-from-story prompt template.');
  }
}

if (require.main === module) {
  main();
}