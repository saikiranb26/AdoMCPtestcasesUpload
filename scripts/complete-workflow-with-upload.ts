import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

interface CompleteWorkflowConfig {
  storyId: string;
  suiteId?: number;
  testPlanId?: number;
  suiteName?: string;
  sprintNumber?: string;
  skipGeneration?: boolean;
  skipReview?: boolean;
  autoUpload?: boolean;
}

interface StoryConfig {
  testPlanId?: number;
  suiteId?: number | null;
  suiteName: string;
  sprintNumber: string;
  priority: string;
}

function loadConfig(): any {
  const configPath = path.join(__dirname, '..', 'config', 'testcase-upload-config.json');
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  }
  return {
    defaultSettings: {
      organization: "trintech-coe",
      project: "Cadency",
      defaultTestPlanId: 12345,
      defaultSuiteId: 67890,
      createSuiteIfNotExists: true,
      suiteNamingPattern: "{storyId} - {storyTitle}",
      uploadMethod: "automated"
    },
    storyConfigs: {}
  };
}

function saveConfig(config: any): void {
  const configPath = path.join(__dirname, '..', 'config', 'testcase-upload-config.json');
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

function updateStoryConfig(storyId: string, updates: Partial<StoryConfig>): void {
  const config = loadConfig();
  
  if (!config.storyConfigs[storyId]) {
    config.storyConfigs[storyId] = {
      testPlanId: config.defaultSettings.defaultTestPlanId,
      suiteId: null,
      suiteName: `${storyId} - Auto Generated Suite`,
      sprintNumber: "Current Sprint",
      priority: "Medium"
    };
  }
  
  Object.assign(config.storyConfigs[storyId], updates);
  saveConfig(config);
}

async function runCommand(command: string, description: string): Promise<string> {
  console.log(` ${description}...`);
  console.log(`   Command: ${command}`);
  
  try {
    const output = execSync(command, {
      encoding: 'utf8',
      stdio: 'pipe',
      cwd: process.cwd()
    });
    
    console.log(` ${description} completed successfully`);
    return output;
  } catch (error: any) {
    console.error(` ${description} failed:`);
    console.error(`   Error: ${error.message}`);
    if (error.stdout) {
      console.error(`   Output: ${error.stdout}`);
    }
    if (error.stderr) {
      console.error(`   Error Output: ${error.stderr}`);
    }
    throw new Error(`${description} failed: ${error.message}`);
  }
}

function findLatestGeneratedFile(storyId: string, extension: string): string | null {
  const generatedDir = path.join(__dirname, '..', 'generated-testcases');
  
  if (!fs.existsSync(generatedDir)) {
    return null;
  }
  
  const files = fs.readdirSync(generatedDir)
    .filter(file => file.includes(`${storyId}_`) && file.endsWith(extension))
    .sort()
    .reverse();
  
  return files.length > 0 ? path.join(generatedDir, files[0]) : null;
}

function getExcelFileName(storyId: string): string | null {
  const generatedDir = path.join(__dirname, '..', 'generated-testcases');
  
  if (!fs.existsSync(generatedDir)) {
    return null;
  }
  
  const files = fs.readdirSync(generatedDir)
    .filter(file => file.startsWith(`TestCases_${storyId}_`) && file.endsWith('.xlsx'))
    .sort()
    .reverse();
  
  return files.length > 0 ? files[0] : null;
}

async function promptForSuiteId(): Promise<number> {
  return new Promise((resolve) => {
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    readline.question('Enter the Azure DevOps Suite ID where test cases should be uploaded: ', (answer: string) => {
      readline.close();
      const suiteId = parseInt(answer.trim());
      if (isNaN(suiteId)) {
        console.error(' Invalid suite ID. Please provide a numeric value.');
        process.exit(1);
      }
      resolve(suiteId);
    });
  });
}

async function runCompleteWorkflowWithUpload(config: CompleteWorkflowConfig): Promise<void> {
  console.log(' Starting Complete Test Case Workflow with Automated Upload');
  console.log('');
  console.log(` Story ID: ${config.storyId}`);
  console.log(` Test Plan ID: ${config.testPlanId || 'To be determined'}`);
  console.log(` Suite ID: ${config.suiteId || 'To be determined'}`);
  console.log(` Auto Upload: ${config.autoUpload ? 'Yes' : 'No'}`);
  console.log('');

  // Step 1: Generate test cases (unless skipped)
  if (!config.skipGeneration) {
    console.log('Step 1: Generate Test Cases');
    console.log('');
    
    await runCommand(
      `npm run auto:testcases -- ${config.storyId} --auto`,
      'Generating test cases from user story'
    );
    
    console.log('');
  } else {
    console.log('Step 1: Generate Test Cases - SKIPPED');
    console.log('');
    console.log(' Using existing generated test cases');
    console.log('');
  }

  // Step 2: Update configuration
  console.log('Step 2: Update Configuration');
  console.log('');
  
  const configUpdates: Partial<StoryConfig> = {};
  
  if (config.testPlanId) {
    configUpdates.testPlanId = config.testPlanId;
  }
  
  if (config.suiteName) {
    configUpdates.suiteName = config.suiteName;
  }
  
  if (config.sprintNumber) {
    configUpdates.sprintNumber = config.sprintNumber;
  }
  
  if (config.suiteId) {
    configUpdates.suiteId = config.suiteId;
  }
  
  updateStoryConfig(config.storyId, configUpdates);
  console.log(' Configuration updated');
  console.log('');

  // Step 3: Manual review prompt (unless skipped)
  if (!config.skipReview) {
    console.log('Step 3: Manual Review');
    console.log('');
    
    const excelFile = getExcelFileName(config.storyId);
    if (excelFile) {
      console.log(` Excel file generated: ${excelFile}`);
      console.log('');
      console.log(' MANUAL REVIEW REQUIRED:');
      console.log('   1. Open the Excel file and review the generated test cases');
      console.log('   2. Make any necessary edits to titles, steps, or priorities');
      console.log('   3. Save the Excel file if you made changes');
      console.log('   4. Come back here and press Enter to continue...');
      console.log('');
      
      // Wait for user input
      await new Promise((resolve) => {
        const readline = require('readline').createInterface({
          input: process.stdin,
          output: process.stdout
        });
        
        readline.question('Press Enter after reviewing the Excel file: ', () => {
          readline.close();
          resolve(void 0);
        });
      });
      
      console.log(' Manual review completed');
    } else {
      console.log(' No Excel file found. Continuing with JSON data.');
    }
    console.log('');
  } else {
    console.log('Step 3: Manual Review - SKIPPED');
    console.log('');
    console.log(' Proceeding without manual review');
    console.log('');
  }

  // Step 4: Get suite ID if not provided
  if (!config.suiteId && config.autoUpload) {
    console.log('Step 4: Suite ID Configuration');
    console.log('');
    
    console.log(' Suite ID is required for automated upload.');
    console.log('You can find the Suite ID in Azure DevOps:');
    console.log('   1. Navigate to Test Plans in Azure DevOps');
    console.log('   2. Open your Test Plan');
    console.log('   3. Find or create the test suite for this story');
    console.log('   4. The Suite ID appears in the URL or suite details');
    console.log('');
    
    config.suiteId = await promptForSuiteId();
    
    // Update config with the suite ID
    updateStoryConfig(config.storyId, { suiteId: config.suiteId });
    
    console.log(` Suite ID configured: ${config.suiteId}`);
    console.log('');
  }

  // Step 5: Automated upload
  if (config.autoUpload && config.suiteId) {
    console.log('Step 5: Automated Upload to Azure DevOps');
    console.log('');
    
    const testPlanArg = config.testPlanId ? ` --test-plan-id=${config.testPlanId}` : '';
    await runCommand(
      `npm run upload:testcases -- ${config.storyId} ${config.suiteId}${testPlanArg}`,
      'Uploading test cases to Azure DevOps'
    );
    
    console.log('');
  } else if (config.autoUpload && !config.suiteId) {
    console.log('Step 5: Upload Preparation');
    console.log('');
    console.log(' Cannot perform automated upload without Suite ID');
    
    await runCommand(
      `npm run prepare:upload -- ${config.storyId}`,
      'Preparing manual upload instructions'
    );
    
    console.log('');
  } else {
    console.log('Step 5: Upload Preparation');
    console.log('');
    
    await runCommand(
      `npm run prepare:upload -- ${config.storyId}`,
      'Preparing upload instructions'
    );
    
    console.log('');
  }

  // Summary
  console.log(' WORKFLOW COMPLETE');
  console.log('');
  console.log('');
  
  const latestJson = findLatestGeneratedFile(config.storyId, '.json');
  const latestMarkdown = findLatestGeneratedFile(config.storyId, '.md');
  const excelFile = getExcelFileName(config.storyId);
  
  console.log(' Generated Files:');
  if (latestJson) {
    console.log(`   JSON: ${path.basename(latestJson)}`);
  }
  if (latestMarkdown) {
    console.log(`   Markdown: ${path.basename(latestMarkdown)}`);
  }
  if (excelFile) {
    console.log(`   Excel: ${excelFile}`);
  }
  console.log('');
  
  if (config.autoUpload && config.suiteId) {
    console.log(' Test cases have been automatically uploaded to Azure DevOps!');
    console.log('');
    console.log(' Next Steps:');
    console.log(`   1. Visit: https://dev.azure.com/trintech-coe/Cadency/_testPlans`);
    console.log(`   2. Open Test Plan ${config.testPlanId || 'configured'}`);
    console.log(`   3. Navigate to Suite ${config.suiteId}`);
    console.log('   4. Verify all test cases are present and correctly formatted');
    console.log('   5. Execute test cases as needed');
  } else {
    console.log(' Manual upload required:');
    console.log('   1. Follow the upload instructions provided above');
    console.log('   2. Use the Excel file for copy-paste into Azure DevOps grid');
    console.log('   3. Or run automated upload: npm run upload:testcases <story-id> <suite-id>');
  }
  
  console.log('');
  console.log(' Complete workflow finished successfully!');
}

function parseArguments(): CompleteWorkflowConfig {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`\n Complete Test Case Workflow with Automated Upload`);
    console.log(``);
    console.log(`\nUsage Examples:`);
    console.log(`\n Basic workflow (generate + manual upload instructions):`);
    console.log(`   npm run workflow:complete -- 178371`);
    console.log(`\n Full automation (generate + auto upload):`);
    console.log(`   npm run workflow:complete -- 178371 178798 186925`);
    console.log(`   npm run workflow:complete -- 178371 --test-plan-id=178798 --suite-id=186925 --auto-upload`);
    console.log(`\n Workflow with configuration:`);
    console.log(`   npm run workflow:complete -- 178371 --test-plan-id=123 --suite-id=456 --auto-upload`);
    console.log(`\n Advanced options:`);
    console.log(`   npm run workflow:complete -- 178371 --suite-id=456 --suite-name="Security Tests" --sprint="Sprint 25" --auto-upload`);
    console.log(`\n Skip generation (use existing files):`);
    console.log(`   npm run workflow:complete -- 178371 --skip-generation --suite-id=456 --auto-upload`);
    console.log(`\n Skip manual review:`);
    console.log(`   npm run workflow:complete -- 178371 --skip-review --suite-id=456 --auto-upload`);
    console.log(`\nFlags:`);
    console.log(`   --suite-id=<id>        Azure DevOps Suite ID`);
    console.log(`   --test-plan-id=<id>    Azure DevOps Test Plan ID`);
    console.log(`   --suite-name="name"    Custom suite name`);
    console.log(`   --sprint="Sprint XX"   Sprint number/name`);
    console.log(`   --auto-upload          Enable automated upload to Azure DevOps`);
    console.log(`   --skip-generation      Skip test case generation (use existing)`);
    console.log(`   --skip-review          Skip manual Excel review`);
    console.log(`\n Benefits of Automated Upload:`);
    console.log(`    No more manual copy-paste from Excel`);
    console.log(`    Automatic test case creation in Azure DevOps`);
    console.log(`    Proper linking to user stories`);
    console.log(`    Consistent formatting and metadata`);
    console.log(`    Complete end-to-end automation`);
    console.log(`\n Prerequisites:`);
    console.log(`   1. Azure DevOps PAT configured in environment`);
    console.log(`   2. Test Plan and Suite created in Azure DevOps`);
    console.log(`   3. Suite ID available for automated upload`);
    console.log('');
    process.exit(1);
  }
  
  const storyId = args[0];
  const config: CompleteWorkflowConfig = {
    storyId,
    skipGeneration: args.includes('--skip-generation'),
    skipReview: args.includes('--skip-review'),
    autoUpload: args.includes('--auto-upload')
  };

  // Positional support: <storyId> <testPlanId> <suiteId>
  if (args.length >= 3) {
    const testPlanId = parseInt(args[1]);
    const suiteId = parseInt(args[2]);
    if (!isNaN(testPlanId)) {
      config.testPlanId = testPlanId;
    }
    if (!isNaN(suiteId)) {
      config.suiteId = suiteId;
    }
    if (config.testPlanId && config.suiteId && !config.autoUpload) {
      config.autoUpload = true;
    }
  }

  // Parse optional arguments
  const suiteIdArg = args.find(arg => arg.startsWith('--suite-id='));
  if (suiteIdArg) {
    config.suiteId = parseInt(suiteIdArg.split('=')[1]);
  }
  
  const testPlanIdArg = args.find(arg => arg.startsWith('--test-plan-id='));
  if (testPlanIdArg) {
    config.testPlanId = parseInt(testPlanIdArg.split('=')[1]);
  }
  
  const suiteNameArg = args.find(arg => arg.startsWith('--suite-name='));
  if (suiteNameArg) {
    config.suiteName = suiteNameArg.split('=')[1].replace(/"/g, '');
  }
  
  const sprintArg = args.find(arg => arg.startsWith('--sprint='));
  if (sprintArg) {
    config.sprintNumber = sprintArg.split('=')[1].replace(/"/g, '');
  }
  
  return config;
}

async function main(): Promise<void> {
  try {
    const config = parseArguments();
    await runCompleteWorkflowWithUpload(config);
  } catch (error) {
    console.error(`\n Workflow Error:`, error instanceof Error ? error.message : String(error));
    console.error(`\nPlease check:`);
    console.error(`  1. Azure DevOps environment variables are configured`);
    console.error(`  2. Story ID exists and is accessible`);
    console.error(`  3. Suite ID is valid (if using automated upload)`);
    console.error(`  4. PAT token has required permissions`);
    console.error('');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { runCompleteWorkflowWithUpload };
