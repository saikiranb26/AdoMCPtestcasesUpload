import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { generateUploadInstructions, loadConfig, updateStoryConfig } from './prepare-upload';

interface WorkflowConfig {
  storyId: string;
  testPlanId?: number;
  suiteId?: number;
  suiteName?: string;
  sprintNumber?: string;
  autoGenerate?: boolean;
}

async function runCompleteWorkflow(config: WorkflowConfig): Promise<void> {
  const { storyId, testPlanId, suiteId, suiteName, sprintNumber, autoGenerate = true } = config;
  
  console.log(`🚀 Starting Complete Test Case Workflow for Story ${storyId}`);
  console.log(`═══════════════════════════════════════════════════════════════════════════`);
  
  try {
    // Step 1: Generate test cases (if enabled)
    if (autoGenerate) {
      console.log(`\n📋 Step 1: Generating Test Cases...`);
      console.log(`⏳ Running: npm run auto:testcases ${storyId} -- --auto`);
      
      try {
        execSync(`npm run auto:testcases ${storyId} -- --auto`, { 
          stdio: 'inherit',
          cwd: path.join(__dirname, '..')
        });
        console.log(`✅ Test case generation completed successfully!`);
      } catch (error) {
        console.error(`❌ Test case generation failed:`, error);
        throw new Error(`Failed to generate test cases for story ${storyId}`);
      }
    } else {
      console.log(`\n📋 Step 1: Skipping test case generation (using existing files)`);
    }
    
    // Step 2: Update configuration if provided
    if (testPlanId || suiteId || suiteName || sprintNumber) {
      console.log(`\n⚙️ Step 2: Updating Configuration...`);
      
      const updates: any = {};
      if (testPlanId) updates.testPlanId = testPlanId;
      if (suiteId) updates.suiteId = suiteId;
      if (suiteName) updates.suiteName = suiteName;
      if (sprintNumber) updates.sprintNumber = sprintNumber;
      
      updateStoryConfig(storyId, updates);
      console.log(`✅ Configuration updated successfully!`);
    } else {
      console.log(`\n⚙️ Step 2: Using existing configuration`);
    }
    
    // Step 3: Generate upload instructions
    console.log(`\n📋 Step 3: Preparing Upload Instructions...`);
    generateUploadInstructions(storyId);
    
    // Step 4: Summary and next steps
    console.log(`\n🎉 Workflow Completed Successfully!`);
    console.log(`═══════════════════════════════════════════════════`);
    console.log(`\n📋 What's Ready:`);
    console.log(`   ✅ Test cases generated and saved to Excel`);
    console.log(`   ✅ Configuration updated for Azure DevOps`);
    console.log(`   ✅ Upload instructions provided above`);
    console.log(`\n🚀 Next Manual Steps:`);
    console.log(`   1. Review the Excel file (make manual edits if needed)`);
    console.log(`   2. Follow the upload instructions above`);
    console.log(`   3. Navigate to Azure DevOps Test Plans`);
    console.log(`   4. Use grid method to paste test cases`);
    console.log(`   5. Verify upload completion`);
    console.log(`\n💡 Pro Tip: Save the Excel file after any manual edits before uploading!`);
    
  } catch (error) {
    console.error(`\n❌ Workflow failed:`, error instanceof Error ? error.message : String(error));
    console.log(`\n🔄 Troubleshooting:`);
    console.log(`   1. Check Azure DevOps connection: npm run health:ado`);
    console.log(`   2. Verify story ID exists: npm run fetch:story ${storyId}`);
    console.log(`   3. Check configuration: config/testcase-upload-config.json`);
    throw error;
  }
}

function parseArguments(): WorkflowConfig {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`\n🚀 Complete Test Case Workflow`);
    console.log(`═══════════════════════════════════════════════════`);
    console.log(`\nUsage Examples:`);
    console.log(`\n📋 Basic workflow (generate + upload prep):`);
    console.log(`   npm run full:workflow 154746`);
    console.log(`\n⚙️ Workflow with configuration:`);
    console.log(`   npm run full:workflow 154746 --test-plan-id=123 --suite-id=456`);
    console.log(`\n📊 Advanced options:`);
    console.log(`   npm run full:workflow 154746 --test-plan-id=123 --suite-name="My Suite" --sprint="Sprint 24"`);
    console.log(`\n🔧 Skip generation (use existing files):`);
    console.log(`   npm run full:workflow 154746 --no-generate --suite-id=456`);
    console.log(`\nParameters:`);
    console.log(`   --test-plan-id=<id>     Azure DevOps Test Plan ID`);
    console.log(`   --suite-id=<id>         Azure DevOps Test Suite ID (optional)`);
    console.log(`   --suite-name="<name>"   Custom suite name`);
    console.log(`   --sprint="<name>"       Sprint number/name`);
    console.log(`   --no-generate           Skip test case generation`);
    process.exit(1);
  }
  
  const storyId = args[0];
  const config: WorkflowConfig = { storyId };
  
  // Parse command line arguments
  args.slice(1).forEach(arg => {
    if (arg.startsWith('--test-plan-id=')) {
      config.testPlanId = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--suite-id=')) {
      config.suiteId = parseInt(arg.split('=')[1]);
    } else if (arg.startsWith('--suite-name=')) {
      config.suiteName = arg.split('=')[1].replace(/"/g, '');
    } else if (arg.startsWith('--sprint=')) {
      config.sprintNumber = arg.split('=')[1].replace(/"/g, '');
    } else if (arg === '--no-generate') {
      config.autoGenerate = false;
    }
  });
  
  return config;
}

async function main(): Promise<void> {
  try {
    const config = parseArguments();
    await runCompleteWorkflow(config);
  } catch (error) {
    console.error(`❌ Workflow Error:`, error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

export { runCompleteWorkflow };