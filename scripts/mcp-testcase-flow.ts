import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import * as XLSX from 'xlsx';
import { ensureMcpEnv, hasMcpCli, runMcpCommandWithRetry } from './mcp-utils';

dotenv.config();

type WorkflowMode = 'generate' | 'upload';

interface StoryDetails {
  id: number;
  title: string;
  description: string;
  acceptanceCriteria: string;
  assignedTo: string;
  productRelease: string;
  component: string;
}

interface Step {
  action: string;
  expected: string;
}

interface GeneratedTestCase {
  title: string;
  steps: Step[];
  priority: 'High' | 'Medium' | 'Low';
}

interface UploadConfig {
  storyId: number;
  testPlanId: number;
  suiteId: number;
  filePath: string;
}

function getArg(args: string[], name: string): string | undefined {
  const idx = args.indexOf(`--${name}`);
  if (idx === -1 || idx === args.length - 1) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], name: string): boolean {
  return args.includes(`--${name}`);
}

function cleanHtml(htmlContent: string): string {
  return htmlContent
    .replace(/<li>/gi, '\n')
    .replace(/<\/li>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n+/g, '\n')
    .trim();
}

async function promptYesNo(question: string): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase().startsWith('y'));
    });
  });
}

function requireMcp(options: { allowNoCli?: boolean } = {}): { project: string } {
  if (!hasMcpCli() && !options.allowNoCli) {
    throw new Error('MCP CLI not found on PATH. Please ensure Azure DevOps MCP is installed.');
  }
  const { project } = ensureMcpEnv();
  return { project };
}

function fetchStoryWithMcp(storyId: number): StoryDetails {
  const { project } = requireMcp();
  const command = `mcp_ado_wit_get_work_item --project "${project}" --workItemId ${storyId} --output json`;
  const raw = runMcpCommandWithRetry(command, `Fetching work item ${storyId}`);
  const parsed = JSON.parse(raw);
  const fields = parsed?.fields ?? parsed?.value?.fields;
  if (!fields) {
    throw new Error(`Work item ${storyId} not found or has no fields`);
  }

  return {
    id: storyId,
    title: fields['System.Title'] || 'No title',
    description: fields['System.Description'] || '',
    acceptanceCriteria: fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '',
    assignedTo:
      fields['System.AssignedTo']?.displayName ||
      fields['System.AssignedTo']?.uniqueName ||
      fields['System.AssignedTo'] ||
      '',
    productRelease: fields['Safe-Trintech.ProductRelease'] || '',
    component: fields['Safe-Trintech.Component'] || ''
  };
}

function readStoryFromJson(filePath: string, storyId: number): StoryDetails {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Story JSON not found: ${filePath}`);
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);
  const fields = parsed?.fields ?? parsed?.value?.fields;
  if (!fields) {
    throw new Error('Story JSON missing fields (expected MCP work item JSON).');
  }
  return {
    id: storyId,
    title: fields['System.Title'] || 'No title',
    description: fields['System.Description'] || '',
    acceptanceCriteria: fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '',
    assignedTo:
      fields['System.AssignedTo']?.displayName ||
      fields['System.AssignedTo']?.uniqueName ||
      fields['System.AssignedTo'] ||
      '',
    productRelease: fields['Safe-Trintech.ProductRelease'] || '',
    component: fields['Safe-Trintech.Component'] || ''
  };
}

function splitAcceptanceCriteria(acText: string): string[] {
  if (!acText) return [];
  const cleaned = cleanHtml(acText);
  const lines = cleaned
    .split(/\r?\n|•|-/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return lines.length > 0 ? lines : [cleaned];
}

function shorten(text: string, max = 60): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1)}…`;
}

function generateTestCases(story: StoryDetails): GeneratedTestCase[] {
  const criteria = splitAcceptanceCriteria(story.acceptanceCriteria);
  const source = criteria.length > 0 ? criteria : splitAcceptanceCriteria(story.description || story.title);

  const cases: GeneratedTestCase[] = source.map((criterion, index) => ({
    title: `US ${story.id} - AC${index + 1}: ${shorten(criterion)}`,
    priority: 'High',
    steps: [
      { action: 'Open the application and navigate to the relevant area', expected: 'Target area is displayed' },
      { action: `Execute the behavior described: ${criterion}`, expected: 'Action completes without errors' },
      { action: 'Verify the expected outcome', expected: criterion }
    ]
  }));

  if (cases.length === 0) {
    cases.push({
      title: `US ${story.id} - General validation`,
      priority: 'Medium',
      steps: [
        { action: 'Open the application and navigate to the relevant area', expected: 'Target area is displayed' },
        { action: 'Perform the main workflow described in the story', expected: 'Workflow completes successfully' },
        { action: 'Validate the user story expectations', expected: 'All acceptance criteria are satisfied' }
      ]
    });
  }

  return cases;
}

function findHeaderRow(ws: XLSX.WorkSheet): { rowIndex: number; headers: string[]; startCol: number } {
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  for (let r = range.s.r; r <= range.e.r; r++) {
    const headers: string[] = [];
    let hasValue = false;
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      headers.push(cell?.v ? String(cell.v) : '');
      if (cell?.v) hasValue = true;
    }
    if (hasValue) {
      return { rowIndex: r, headers, startCol: range.s.c };
    }
  }
  return { rowIndex: 0, headers: [], startCol: 0 };
}

function headerKey(value: string): string {
  return value.toLowerCase().trim();
}

function buildRow(headers: string[], values: Record<string, string | number>): Array<string | number> {
  return headers.map((header) => {
    const key = headerKey(header);
    if (key in values) return values[key];
    return '';
  });
}

function writeTestCasesToExcel(
  templatePath: string,
  outputPath: string,
  story: StoryDetails,
  testCases: GeneratedTestCase[]
): void {
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath}`);
  }

  const workbook = XLSX.readFile(templatePath);
  const sheetName = workbook.SheetNames[0];
  const ws = workbook.Sheets[sheetName];
  const { rowIndex, headers, startCol } = findHeaderRow(ws);

  const rows: Array<Array<string | number>> = [];
  testCases.forEach((testCase) => {
    testCase.steps.forEach((step) => {
      rows.push(
        buildRow(headers, {
          'title': testCase.title,
          'step action': step.action,
          'step result': step.expected,
          'assigned to': story.assignedTo,
          'state': 'Design',
          'product release': story.productRelease,
          'product release ': story.productRelease,
          'component': story.component,
          'automation status': 'Planned',
          'new priority': testCase.priority,
          'estimated manual testing time': 5
        })
      );
    });
  });

  XLSX.utils.sheet_add_aoa(ws, rows, { origin: { r: rowIndex + 1, c: startCol } });

  const endRow = rowIndex + rows.length;
  const endCol = startCol + Math.max(headers.length - 1, 0);
  ws['!ref'] = XLSX.utils.encode_range({
    s: { r: rowIndex, c: startCol },
    e: { r: endRow, c: endCol }
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  XLSX.writeFile(workbook, outputPath);
}

function parseExcelForUpload(filePath: string): GeneratedTestCase[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found: ${filePath}`);
  }

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const ws = workbook.Sheets[sheetName];
  const { rowIndex, headers, startCol } = findHeaderRow(ws);
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');

  const headerIndex = headers.reduce<Record<string, number>>((acc, header, idx) => {
    acc[headerKey(header)] = idx;
    return acc;
  }, {});

  const cases = new Map<string, GeneratedTestCase>();
  let lastTitle = '';

  for (let r = rowIndex + 1; r <= range.e.r; r++) {
    const row: string[] = [];
    let hasData = false;
    for (let c = startCol; c <= range.e.c; c++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      const value = cell?.v ? String(cell.v) : '';
      row.push(value);
      if (value) hasData = true;
    }
    if (!hasData) continue;

    const titleCell = row[headerIndex['title']] || '';
    const title = titleCell.trim() || lastTitle;
    if (!title) continue;
    lastTitle = title;

    const action = row[headerIndex['step action']] || '';
    const expected = row[headerIndex['step result']] || '';
    const priority = (row[headerIndex['new priority']] || 'Medium') as 'High' | 'Medium' | 'Low';

    const existing = cases.get(title);
    if (existing) {
      existing.steps.push({ action, expected });
    } else {
      cases.set(title, { title, priority, steps: [{ action, expected }] });
    }
  }

  return Array.from(cases.values());
}

function formatStepsForMcp(steps: Step[]): string {
  return steps
    .map((step, index) => `${index + 1}. ${step.action}|${step.expected}`)
    .join('\\n')
    .replace(/"/g, '\\"');
}

function mapPriority(priority: string): number {
  switch (priority.toLowerCase()) {
    case 'high':
      return 1;
    case 'low':
      return 3;
    default:
      return 2;
  }
}

function uploadTestCases(config: UploadConfig): void {
  const { project } = requireMcp();
  const testCases = parseExcelForUpload(config.filePath);

  if (testCases.length === 0) {
    throw new Error('No test cases found in the Excel file.');
  }

  const createdIds: number[] = [];

  testCases.forEach((testCase) => {
    const steps = formatStepsForMcp(testCase.steps);
    const priority = mapPriority(testCase.priority);
    const command =
      `mcp_ado_testplan_create_test_case ` +
      `--project "${project}" ` +
      `--title "${testCase.title.replace(/"/g, '\\"')}" ` +
      `--steps "${steps}" ` +
      `--priority ${priority} ` +
      `--testsWorkItemId ${config.storyId} ` +
      `--output json`;

    const output = runMcpCommandWithRetry(command, `Creating test case "${testCase.title}"`);
    const parsed = JSON.parse(output);
    const createdId = parsed?.id ?? parsed?.value?.id;
    if (!createdId) {
      throw new Error(`Failed to create test case "${testCase.title}". MCP response: ${output}`);
    }
    createdIds.push(Number(createdId));
  });

  const idList = createdIds.join(',');
  const addCommand =
    `mcp_ado_testplan_add_test_cases_to_suite ` +
    `--project "${project}" ` +
    `--planId ${config.testPlanId} ` +
    `--suiteId ${config.suiteId} ` +
    `--testCaseIds "${idList}" ` +
    `--output json`;

  runMcpCommandWithRetry(addCommand, `Adding ${createdIds.length} test cases to suite ${config.suiteId}`);
}

function buildMcpUploadCommands(config: UploadConfig, project: string): string[] {
  const testCases = parseExcelForUpload(config.filePath);
  const commands: string[] = [];
  testCases.forEach((testCase) => {
    const steps = formatStepsForMcp(testCase.steps);
    const priority = mapPriority(testCase.priority);
    const createCommand =
      `mcp_ado_testplan_create_test_case ` +
      `--project "${project}" ` +
      `--title "${testCase.title.replace(/"/g, '\\"')}" ` +
      `--steps "${steps}" ` +
      `--priority ${priority} ` +
      `--testsWorkItemId ${config.storyId} ` +
      `--output json`;
    commands.push(createCommand);
  });

  commands.push(
    `# After creating all test cases, collect their IDs and add to suite in one go:` +
    `\n# mcp_ado_testplan_add_test_cases_to_suite --project "${project}" --planId ${config.testPlanId} --suiteId ${config.suiteId} --testCaseIds "id1,id2,id3" --output json`
  );

  return commands;
}

function buildCopilotUploadPrompt(config: UploadConfig, project: string, commands: string[]): string {
  const createCommands = commands.filter((line) => !line.startsWith('#'));
  return [
    'You are running Azure DevOps MCP tools in Copilot Chat.',
    `Create test cases for Story ${config.storyId} and add them to Test Plan ${config.testPlanId}, Suite ${config.suiteId} in one flow.`,
    '',
    'Step 1: Execute each command below and capture the returned test case IDs.',
    ...createCommands.map((cmd) => `- ${cmd}`),
    '',
    'Step 2: After all test cases are created, add them to the suite in one command (comma-separated IDs):',
    `mcp_ado_testplan_add_test_cases_to_suite --project "${project}" --planId ${config.testPlanId} --suiteId ${config.suiteId} --testCaseIds "id1,id2,id3" --output json`,
    '',
    'Please execute Step 1 commands, collect the created IDs, then run Step 2 automatically.'
  ].join('\n');
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const mode: WorkflowMode = hasFlag(args, 'upload') ? 'upload' : 'generate';
  const chatMode = hasFlag(args, 'chat');

  const storyId = Number(getArg(args, 'storyId'));
  const testPlanId = Number(getArg(args, 'testPlanId'));
  const suiteId = Number(getArg(args, 'suiteId'));

  if (!storyId || !testPlanId || !suiteId) {
    console.error('Usage: ts-node scripts/mcp-testcase-flow.ts --storyId <id> --testPlanId <id> --suiteId <id> [--upload] [--file <path>] [--template <path>] [--outDir <path>]');
    process.exit(1);
  }

  if (hasFlag(args, 'healthcheck')) {
    const { project } = requireMcp({ allowNoCli: chatMode });
    const healthCommand = `mcp_ado_wit_list_work_items --project "${project}" --top 1 --output json`;
    if (chatMode) {
      console.log('MCP healthcheck command (run in Copilot Chat):');
      console.log(healthCommand);
    } else {
      runMcpCommandWithRetry(healthCommand, 'MCP auth validation');
      console.log('✅ MCP auth validated (work item read access ok).');
    }
  }

  const templatePath = getArg(args, 'template') || path.join('docs', 'Template VSTS (1).xlsx');
  const outDir = getArg(args, 'outDir') || path.join('output', `Story-${storyId}`);

  if (mode === 'upload') {
    const filePath = getArg(args, 'file');
    if (!filePath) {
      console.error('Upload mode requires --file <path>');
      process.exit(1);
    }
    if (chatMode) {
      const { project } = requireMcp({ allowNoCli: true });
      const commands = buildMcpUploadCommands({ storyId, testPlanId, suiteId, filePath }, project);
      const outPath = path.join(path.dirname(filePath), 'mcp-upload-commands.txt');
      fs.writeFileSync(outPath, commands.join('\n\n'), 'utf8');
      const promptPath = path.join(path.dirname(filePath), 'mcp-upload-prompt.txt');
      fs.writeFileSync(promptPath, buildCopilotUploadPrompt({ storyId, testPlanId, suiteId, filePath }, project, commands), 'utf8');
      console.log(`✅ MCP upload commands generated: ${outPath}`);
      console.log(`✅ Copilot Chat prompt generated: ${promptPath}`);
      console.log('Run the commands in Copilot Chat (MCP).');
    } else {
      uploadTestCases({ storyId, testPlanId, suiteId, filePath });
      console.log('✅ Upload completed.');
    }
    return;
  }

  let story: StoryDetails;
  if (chatMode) {
    const storyJson = getArg(args, 'storyJson');
    if (!storyJson) {
      const { project } = requireMcp({ allowNoCli: true });
      console.log('MCP fetch command (run in Copilot Chat):');
      console.log(`mcp_ado_wit_get_work_item --project "${project}" --workItemId ${storyId} --output json`);
      const outDirChat = path.join('output', `Story-${storyId}`);
      fs.mkdirSync(outDirChat, { recursive: true });
      const storyJsonPath = path.join(outDirChat, `story-${storyId}.json`);
      const promptPath = path.join(outDirChat, 'mcp-fetch-prompt.txt');
      fs.writeFileSync(promptPath, buildCopilotFetchPrompt(storyId, project), 'utf8');
      console.log(`✅ Copilot Chat prompt generated: ${promptPath}`);
      console.log(`Save the JSON to: ${storyJsonPath}`);
      console.log('Then rerun with:');
      console.log(`   ts-node scripts/mcp-testcase-flow.ts --chat --storyId ${storyId} --testPlanId ${testPlanId} --suiteId ${suiteId} --storyJson "${storyJsonPath}"`);
      return;
    }
    story = readStoryFromJson(storyJson, storyId);
  } else {
    story = fetchStoryWithMcp(storyId);
  }
  const testCases = generateTestCases(story);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputPath = path.join(outDir, `Story_${storyId}_TestCases_${timestamp}.xlsx`);

  writeTestCasesToExcel(templatePath, outputPath, story, testCases);
  console.log(`✅ Test cases generated: ${outputPath}`);

  const proceed = await promptYesNo('Ready to upload these test cases to Azure DevOps now? (y/n): ');
  if (!proceed) {
    console.log('ℹ️  Upload skipped. Run this when ready:');
    const base = `ts-node scripts/mcp-testcase-flow.ts --upload --file "${outputPath}" --storyId ${storyId} --testPlanId ${testPlanId} --suiteId ${suiteId}`;
    console.log(`   ${chatMode ? `${base} --chat` : base}`);
    return;
  }

  if (chatMode) {
    const { project } = requireMcp({ allowNoCli: true });
    const commands = buildMcpUploadCommands({ storyId, testPlanId, suiteId, filePath: outputPath }, project);
    const outPath = path.join(path.dirname(outputPath), 'mcp-upload-commands.txt');
    fs.writeFileSync(outPath, commands.join('\n\n'), 'utf8');
    const promptPath = path.join(path.dirname(outputPath), 'mcp-upload-prompt.txt');
    fs.writeFileSync(promptPath, buildCopilotUploadPrompt({ storyId, testPlanId, suiteId, filePath: outputPath }, project, commands), 'utf8');
    console.log(`✅ MCP upload commands generated: ${outPath}`);
    console.log(`✅ Copilot Chat prompt generated: ${promptPath}`);
    console.log('Run the commands in Copilot Chat (MCP).');
  } else {
    uploadTestCases({ storyId, testPlanId, suiteId, filePath: outputPath });
    console.log('✅ Upload completed.');
  }
}

main().catch((error) => {
  const message = error?.message || 'Unknown error';
  console.error(`❌ ${message}`);
  if (/401|unauthorized/i.test(message)) {
    console.error('   Auth hint: verify PAT scopes (Work Items Read, Test Management Read/Write) and ADO_MCP_* env vars.');
    console.error('   Also ensure the PAT in .env has no surrounding quotes and is not expired.');
  }
  process.exit(1);
});
function buildCopilotFetchPrompt(storyId: number, project: string): string {
  return [
    'You are running Azure DevOps MCP tools in Copilot Chat.',
    `Fetch the user story ${storyId} from project "${project}" as JSON.`,
    'Run this command and return the JSON output:',
    `mcp_ado_wit_get_work_item --project "${project}" --workItemId ${storyId} --output json`
  ].join('\n');
}
