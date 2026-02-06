import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import * as azdev from 'azure-devops-node-api';
import { ensureMcpEnv, runMcpCommand, hasMcpCli } from './mcp-utils';

dotenv.config();

interface TestCaseStep {
  action: string;
  expected: string;
}

interface TestCaseData {
  title: string;
  steps: TestCaseStep[];
  priority: 'High' | 'Medium' | 'Low';
  tags?: string;
  automationCandidate?: boolean;
  acRef?: string;
  preConditions?: string;
  notes?: string;
}

interface UploadConfig {
  storyId: string;
  testPlanId: number;
  suiteId: number;
  suiteName: string;
}

interface TestCaseUploadResult {
  tempId: string;
  azureDevOpsId: number | null;
  title: string;
  success: boolean;
  error?: string;
}

interface UploadSummary {
  totalTestCases: number;
  successfulUploads: number;
  failedUploads: number;
  results: TestCaseUploadResult[];
  suiteInfo: {
    testPlanId: number;
    suiteId: number;
    suiteName: string;
  };
}

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function mapPriority(priority: string): number {
  switch (priority?.toLowerCase()) {
    case 'high': return 1;
    case 'medium': return 2;
    case 'low': return 3;
    default: return 2;
  }
}

function formatTestStepsForMcp(steps: TestCaseStep[]): string {
  return steps
    .map((step, index) => `${index + 1}. ${step.action}|${step.expected}`)
    .join('\\n')
    .replace(/"/g, '\\"');
}

function formatTestStepsForRest(steps: TestCaseStep[]): string {
  let xml = '<steps id="0" last="' + steps.length + '">';
  steps.forEach((step, index) => {
    const stepNum = index + 1;
    xml += `<step id="${stepNum}" type="ActionStep">`;
    xml += `<parameterizedString isformatted="true">${escapeXml(step.action)}</parameterizedString>`;
    xml += `<parameterizedString isformatted="true">${escapeXml(step.expected)}</parameterizedString>`;
    xml += `<description/>`;
    xml += `</step>`;
  });
  xml += '</steps>';
  return xml;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTestDescription(testCase: TestCaseData): string {
  let description = '';

  if (testCase.preConditions) {
    description += `<strong>Pre-conditions:</strong><br/>${testCase.preConditions}<br/><br/>`;
  }

  if (testCase.acRef) {
    description += `<strong>Acceptance Criteria:</strong> ${testCase.acRef}<br/><br/>`;
  }

  if (testCase.notes) {
    description += `<strong>Notes:</strong><br/>${testCase.notes}`;
  }

  return description;
}

async function parseExcelTestCases(excelFilePath: string): Promise<TestCaseData[]> {
  // For now, this workflow still reads the adjacent JSON produced during generation.
  const jsonFilePath = excelFilePath.replace('.xlsx', '.json');

  if (!fs.existsSync(jsonFilePath)) {
    throw new Error(`JSON file not found: ${jsonFilePath}. Please ensure the JSON test case file exists.`);
  }

  const jsonContent = fs.readFileSync(jsonFilePath, 'utf8');
  const testSuite = JSON.parse(jsonContent);

  const testCases: TestCaseData[] = testSuite.testCases.map((tc: any) => ({
    title: tc.title,
    steps: tc.steps.map((step: string, index: number) => ({
      action: step,
      expected: index === tc.steps.length - 1 ? tc.expectedResult : 'Step should complete successfully'
    })),
    priority: tc.priority || 'Medium',
    tags: tc.category || '',
    automationCandidate: tc.type === 'Automated' || false,
    acRef: tc.mapsToAC || '',
    preConditions: tc.preconditions || '',
    notes: `Type: ${tc.type || 'Functional'}, Category: ${tc.category || 'General'}`
  }));

  return testCases;
}

async function createTestCaseWithMcp(
  testCase: TestCaseData,
  storyId: string,
  project: string
): Promise<number | null> {
  const steps = formatTestStepsForMcp(testCase.steps);
  const priority = mapPriority(testCase.priority);

  const command =
    `mcp_ado_testplan_create_test_case ` +
    `--project "${project}" ` +
    `--title "${testCase.title.replace(/"/g, '\\"')}" ` +
    `--steps "${steps}" ` +
    `--priority ${priority} ` +
    `--testsWorkItemId ${storyId} ` +
    `--output json`;

  const output = runMcpCommand(command, `Creating test case "${testCase.title}"`);
  try {
    const result = JSON.parse(output);
    const createdId = result?.id ?? result?.value?.id;
    if (createdId) {
      console.log(` Created test case: "${testCase.title}" (ADO ID: ${createdId})`);
      return Number(createdId);
    }
    console.warn(` MCP create returned no ID for "${testCase.title}". Raw: ${output}`);
    return null;
  } catch (error: any) {
    console.error(` Failed to parse MCP create response for "${testCase.title}": ${error.message}`);
    return null;
  }
}

async function createTestCaseWithRest(
  testCase: TestCaseData,
  storyId: string,
  connection: azdev.WebApi
): Promise<number | null> {
  const project = getEnv('AZDO_PROJECT');
  const witApi = await connection.getWorkItemTrackingApi();
  const story = await witApi.getWorkItem(parseInt(storyId));

  const testCaseFields: { [key: string]: any } = {
    'System.WorkItemType': 'Test Case',
    'System.Title': testCase.title,
    'Microsoft.VSTS.TCM.Steps': formatTestStepsForRest(testCase.steps),
    'Microsoft.VSTS.Common.Priority': mapPriority(testCase.priority),
    'System.Description': formatTestDescription(testCase),
    'Safe-Trintech.ProductRelease': story.fields?.['Safe-Trintech.ProductRelease'],
    'Safe-Trintech.Component': story.fields?.['Safe-Trintech.Component'],
    'System.AreaPath': story.fields?.['System.AreaPath'],
    'System.IterationPath': story.fields?.['System.IterationPath'],
    'Automation_Status': 'Planned',
    'Estimated manual testing time': 5,
    'New Priority': 'High',
    'Master Regression Suite': true,
    'Test Category': 'No selection made'
  };

  if (testCase.tags) {
    testCaseFields['System.Tags'] = testCase.tags;
  }

  const operations = Object.entries(testCaseFields).map(([field, value]) => ({
    op: 'add',
    path: `/fields/${field}`,
    value
  }));

  const workItem = await witApi.createWorkItem(undefined, operations, project, 'Test Case');
  if (workItem && workItem.id) {
    console.log(` Created test case: "${testCase.title}" (ADO ID: ${workItem.id})`);
    await linkTestCaseToStory(workItem.id, parseInt(storyId), witApi);
    return workItem.id;
  }
  return null;
}

async function linkTestCaseToStory(testCaseId: number, storyId: number, witApi: any): Promise<void> {
  try {
    const linkOperations = [{
      op: 'add',
      path: '/relations/-',
      value: {
        rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
        url: `https://dev.azure.com/${getEnv('AZDO_ORG')}/${getEnv('AZDO_PROJECT')}/_apis/wit/workItems/${storyId}`,
        attributes: {
          comment: 'Linked during automated test case upload'
        }
      }
    }];

    await witApi.updateWorkItem(undefined, linkOperations, testCaseId);
    console.log(` Linked test case ${testCaseId} to user story ${storyId}`);
  } catch (error: any) {
    console.warn(` Failed to link test case ${testCaseId} to story ${storyId}:`, error.message);
  }
}

async function addTestCasesToSuiteWithRest(
  testCaseIds: number[],
  config: UploadConfig,
  connection: azdev.WebApi
): Promise<void> {
  const project = getEnv('AZDO_PROJECT');
  const testApi = await connection.getTestApi();
  console.log(` Adding ${testCaseIds.length} test cases to suite ${config.suiteId}...`);
  for (const id of testCaseIds) {
    try {
      await testApi.addTestCasesToSuite(project, config.testPlanId, config.suiteId, id.toString());
      console.log(` Added test case ${id} to suite`);
    } catch (error: any) {
      console.warn(` Failed to add test case ${id} to suite:`, error.message);
    }
  }
}

async function addTestCasesToSuiteWithMcp(
  testCaseIds: number[],
  config: UploadConfig,
  project: string
): Promise<void> {
  console.log(` Adding ${testCaseIds.length} test cases to suite ${config.suiteId} via MCP...`);
  for (const testCaseId of testCaseIds) {
    const command =
      `mcp_ado_testplan_add_test_cases_to_suite ` +
      `--project "${project}" ` +
      `--planId ${config.testPlanId} ` +
      `--suiteId ${config.suiteId} ` +
      `--testCaseIds "${testCaseId}" ` +
      `--output json`;
    try {
      runMcpCommand(command, `Add test case ${testCaseId} to suite`);
      console.log(` Added test case ${testCaseId} to suite`);
    } catch (error: any) {
      console.warn(` Failed to add test case ${testCaseId} to suite:`, error.message);
    }
  }
}

async function uploadTestCases(
  testCases: TestCaseData[],
  config: UploadConfig
): Promise<UploadSummary> {
  const useMcp = hasMcpCli();
  let project = '';
  let connection: azdev.WebApi | null = null;

  if (useMcp) {
    const env = ensureMcpEnv();
    project = env.project;
  } else {
    const org = getEnv('AZDO_ORG');
    project = getEnv('AZDO_PROJECT');
    const pat = getEnv('AZDO_PAT');
    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    console.log('⚙️  MCP CLI not found. Using REST SDK for upload...');
  }

  const results: TestCaseUploadResult[] = [];
  const successfulIds: number[] = [];

  console.log(` Starting upload of ${testCases.length} test cases via ${useMcp ? 'MCP' : 'REST'}...`);
  console.log(`Target: Test Plan ${config.testPlanId}, Suite ${config.suiteId} ("${config.suiteName}")`);
  console.log('');

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const tempId = `TC-${(i + 1).toString().padStart(3, '0')}`;

    try {
      console.log(`[${i + 1}/${testCases.length}] Processing: "${testCase.title}"`);

      const azureDevOpsId = useMcp
        ? await createTestCaseWithMcp(testCase, config.storyId, project)
        : await createTestCaseWithRest(testCase, config.storyId, connection!);

      if (azureDevOpsId) {
        successfulIds.push(azureDevOpsId);
        results.push({
          tempId,
          azureDevOpsId,
          title: testCase.title,
          success: true
        });
      } else {
        results.push({
          tempId,
          azureDevOpsId: null,
          title: testCase.title,
          success: false,
          error: 'Failed to create test case'
        });
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error: any) {
      results.push({
        tempId,
        azureDevOpsId: null,
        title: testCase.title,
        success: false,
        error: error.message
      });
    }
  }

  if (successfulIds.length > 0) {
    console.log('');
    console.log(' Adding test cases to test suite...');
    try {
      if (useMcp) {
        await addTestCasesToSuiteWithMcp(successfulIds, config, project);
      } else {
        await addTestCasesToSuiteWithRest(successfulIds, config, connection!);
      }
    } catch (error: any) {
      console.warn(' Some test cases may not have been added to the suite:', error.message);
    }
  }

  const summary: UploadSummary = {
    totalTestCases: testCases.length,
    successfulUploads: results.filter(r => r.success).length,
    failedUploads: results.filter(r => !r.success).length,
    results,
    suiteInfo: {
      testPlanId: config.testPlanId,
      suiteId: config.suiteId,
      suiteName: config.suiteName
    }
  };

  return summary;
}

function loadUploadConfig(
  storyId: string,
  suiteIdOverride?: number,
  testPlanIdOverride?: number
): UploadConfig {
  const configPath = path.join(__dirname, '..', 'config', 'testcase-upload-config.json');

  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration file not found: ${configPath}`);
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  let storyConfig = config.storyConfigs[storyId];

  // If missing, create a temporary in-memory config using defaults and overrides.
  if (!storyConfig) {
    storyConfig = {
      testPlanId: config.defaultSettings.defaultTestPlanId,
      suiteId: config.defaultSettings.defaultSuiteId,
      suiteName: `${storyId} - Auto Upload`,
      sprintNumber: 'Current Sprint',
      priority: 'Medium'
    };
  }

  const testPlanId = testPlanIdOverride ?? storyConfig.testPlanId ?? config.defaultSettings.defaultTestPlanId;
  const suiteId = suiteIdOverride ?? storyConfig.suiteId ?? config.defaultSettings.defaultSuiteId;

  if (!suiteId) {
    throw new Error(`Suite ID not configured for story ${storyId}. Please provide the suite ID.`);
  }

  return {
    storyId,
    testPlanId,
    suiteId,
    suiteName: storyConfig.suiteName
  };
}

function findLatestTestCaseFile(storyId: string): string {
  const generatedDir = path.join(__dirname, '..', 'generated-testcases');

  if (!fs.existsSync(generatedDir)) {
    throw new Error(`Generated test cases directory not found: ${generatedDir}`);
  }

  const files = fs.readdirSync(generatedDir)
    .filter(file => file.includes(`testcases_${storyId}_`) && file.endsWith('.json'))
    .sort()
    .reverse();

  if (files.length === 0) {
    throw new Error(`No test case files found for story ${storyId}. Please run: npm run auto:testcases ${storyId} -- --auto`);
  }

  return path.join(generatedDir, files[0]);
}

function printUploadSummary(summary: UploadSummary): void {
  console.log('');
  console.log('='.repeat(80));
  console.log(' UPLOAD COMPLETE - SUMMARY REPORT');
  console.log('='.repeat(80));
  console.log('');
  console.log(` Upload Statistics:`);
  console.log(`   Total Test Cases: ${summary.totalTestCases}`);
  console.log(`   Successful: ${summary.successfulUploads} `);
  console.log(`   Failed: ${summary.failedUploads} `);
  console.log(`   Success Rate: ${Math.round((summary.successfulUploads / summary.totalTestCases) * 100)}%`);
  console.log('');
  console.log(` Target Location:`);
  console.log(`   Test Plan ID: ${summary.suiteInfo.testPlanId}`);
  console.log(`   Suite ID: ${summary.suiteInfo.suiteId}`);
  console.log(`   Suite Name: "${summary.suiteInfo.suiteName}"`);
  console.log('');

  if (summary.successfulUploads > 0) {
    console.log(' Successfully Uploaded Test Cases:');
    summary.results
      .filter(r => r.success)
      .forEach(result => {
        console.log(`   ${result.tempId}: "${result.title}"  ADO ID: ${result.azureDevOpsId}`);
      });
    console.log('');
  }

  if (summary.failedUploads > 0) {
    console.log(' Failed Uploads:');
    summary.results
      .filter(r => !r.success)
      .forEach(result => {
        console.log(`   ${result.tempId}: "${result.title}" - ${result.error}`);
      });
    console.log('');
  }

  console.log(' Next Steps:');
  console.log(`   1. Visit: ${process.env.ADO_MCP_ORG_URL || 'https://dev.azure.com/<org>'}/_testPlans`);
  console.log(`   2. Open Test Plan ${summary.suiteInfo.testPlanId}`);
  console.log(`   3. Navigate to suite "${summary.suiteInfo.suiteName}"`);
  console.log(`   4. Verify all ${summary.successfulUploads} test cases are present`);
  console.log(`   5. Review test case details and make any final adjustments`);
  console.log('');
  console.log(' Automated upload completed via MCP.');
  console.log('='.repeat(80));
}

async function main(): Promise<void> {
  try {
    const args = process.argv.slice(2);

    if (args.length < 2) {
      console.log('');
      console.log(' Azure DevOps MCP Test Case Upload Tool');
      console.log('');
      console.log('Usage:');
      console.log('  npm run upload:testcases <story-id> <suite-id> [--test-plan-id=<id>]');
      console.log('');
      console.log('Examples:');
      console.log('  npm run upload:testcases 178371 186125');
      console.log('  npm run upload:testcases 154746 12345 --test-plan-id=178798');
      console.log('');
      console.log('Prerequisites:');
      console.log('  1. Test cases must be generated first: npm run auto:testcases <story-id> -- --auto');
      console.log('  2. Review the generated Excel/JSON file if needed');
      console.log('  3. MCP environment variables set: ADO_MCP_AUTH_TOKEN, ADO_MCP_ORG_URL, ADO_MCP_PROJECT (or AZDO_*)');
      console.log('');
      process.exit(1);
    }

    const storyId = args[0];
    const suiteId = parseInt(args[1]);
    const testPlanArg = args.find(a => a.startsWith('--test-plan-id='));
    const testPlanOverride = testPlanArg ? parseInt(testPlanArg.split('=')[1]) : undefined;

    if (isNaN(suiteId)) {
      console.error(' Suite ID must be a number');
      process.exit(1);
    }

    console.log(' Starting automated Azure DevOps test case upload (MCP)...');
    console.log(` Story ID: ${storyId}`);
    console.log(` Target Suite ID: ${suiteId}`);
    console.log('');

    let config: UploadConfig;
    try {
      config = loadUploadConfig(storyId, suiteId, testPlanOverride);
    } catch (error: any) {
      console.error(' Configuration error:', error.message);
      process.exit(1);
    }

    console.log(' Finding latest test case file...');
    let testCaseFile: string;
    try {
      testCaseFile = findLatestTestCaseFile(storyId);
      console.log(` Using file: ${path.basename(testCaseFile)}`);
    } catch (error: any) {
      console.error(' File error:', error.message);
      process.exit(1);
    }

    console.log(' Parsing test cases...');
    let testCases: TestCaseData[];
    try {
      testCases = await parseExcelTestCases(testCaseFile);
      console.log(` Found ${testCases.length} test cases to upload`);
    } catch (error: any) {
      console.error(' Parse error:', error.message);
      process.exit(1);
    }

    const summary = await uploadTestCases(testCases, config);
    printUploadSummary(summary);

    if (summary.failedUploads > 0) {
      process.exit(1);
    }
  } catch (error: any) {
    console.error('');
    console.error(' Unexpected error:', error.message);
    console.error('');
    console.error('Please check:');
    console.error('  1. MCP environment variables are configured');
    console.error('  2. PAT token has correct permissions');
    console.error('  3. Story ID and Suite ID are valid');
    console.error('  4. Test case files exist in generated-testcases/ folder');
    console.error('');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
