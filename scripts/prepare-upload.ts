import * as fs from 'fs';
import * as path from 'path';

interface UploadConfig {
  defaultSettings: {
    organization: string;
    project: string;
    defaultTestPlanId: number;
    defaultSuiteId: number;
    createSuiteIfNotExists: boolean;
    suiteNamingPattern: string;
    uploadMethod: string;
  };
  storyConfigs: Record<string, {
    testPlanId?: number;
    suiteId?: number | null;
    suiteName: string;
    sprintNumber: string;
    priority: string;
  }>;
  uploadInstructions: {
    steps: string[];
    copyInstructions: {
      excelRange: string;
      includeColumns: string;
      pasteTarget: string;
    };
  };
}

interface UserStoryDetails {
  id: number;
  title: string;
  assignedTo: string;
  state: string;
  storyPoints: number;
}

function loadConfig(): UploadConfig {
  const configPath = path.join(__dirname, '..', 'config', 'testcase-upload-config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration file not found: ${configPath}`);
  }
  
  const configContent = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(configContent) as UploadConfig;
}

function saveConfig(config: UploadConfig): void {
  const configPath = path.join(__dirname, '..', 'config', 'testcase-upload-config.json');
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

function findLatestExcelFile(storyId: string): string | null {
  const generatedDir = path.join(__dirname, '..', 'generated-testcases');
  
  if (!fs.existsSync(generatedDir)) {
    return null;
  }
  
  const files = fs.readdirSync(generatedDir);
  const excelFiles = files
    .filter(file => file.startsWith(`TestCases_${storyId}_`) && file.endsWith('.xlsx'))
    .sort((a, b) => {
      // Extract timestamp from filename and sort by newest first
      const timestampA = parseInt(a.match(/_(\d+)\.xlsx$/)?.[1] || '0');
      const timestampB = parseInt(b.match(/_(\d+)\.xlsx$/)?.[1] || '0');
      return timestampB - timestampA;
    });
    
  return excelFiles.length > 0 ? path.join(generatedDir, excelFiles[0]) : null;
}

function generateUploadInstructions(storyId: string, storyDetails?: UserStoryDetails): void {
  const config = loadConfig();
  const storyConfig = config.storyConfigs[storyId];
  const excelFile = findLatestExcelFile(storyId);
  
  if (!excelFile) {
    console.error(`❌ No Excel file found for story ${storyId}. Please generate test cases first.`);
    console.log(`💡 Run: npm run auto:testcases ${storyId} -- --auto`);
    return;
  }
  
  console.log(`\n🚀 Upload Instructions for Story ${storyId}`);
  console.log(`═══════════════════════════════════════════════════`);
  
  if (storyDetails) {
    console.log(`📋 Story: ${storyDetails.title}`);
    console.log(`👤 Assigned: ${storyDetails.assignedTo}`);
    console.log(`📊 State: ${storyDetails.state}`);
    console.log(`🎯 Points: ${storyDetails.storyPoints}`);
    console.log(``);
  }
  
  console.log(`📁 Excel File: ${path.basename(excelFile)}`);
  console.log(`📂 Full Path: ${excelFile}`);
  console.log(``);
  
  // Test Plan and Suite Information
  const testPlanId = storyConfig?.testPlanId || config.defaultSettings.defaultTestPlanId;
  const suiteId = storyConfig?.suiteId;
  const suiteName = storyConfig?.suiteName || `${storyId} - ${storyDetails?.title || 'Test Suite'}`;
  
  console.log(`🎯 Azure DevOps Configuration:`);
  console.log(`   📊 Organization: ${config.defaultSettings.organization}`);
  console.log(`   📋 Project: ${config.defaultSettings.project}`);
  console.log(`   📈 Test Plan ID: ${testPlanId}`);
  console.log(`   📂 Suite ID: ${suiteId || 'TBD (will create new)'}`);
  console.log(`   📝 Suite Name: "${suiteName}"`);
  console.log(`   🏃 Sprint: ${storyConfig?.sprintNumber || 'Current Sprint'}`);
  console.log(``);
  
  // Step-by-step instructions
  console.log(`📋 Step-by-Step Upload Process:`);
  config.uploadInstructions.steps.forEach((step, index) => {
    console.log(`   ${step}`);
  });
  console.log(``);
  
  // Copy-paste specific instructions
  console.log(`📋 Excel Copy Instructions:`);
  console.log(`   📊 ${config.uploadInstructions.copyInstructions.excelRange}`);
  console.log(`   📂 ${config.uploadInstructions.copyInstructions.includeColumns}`);
  console.log(`   🎯 ${config.uploadInstructions.copyInstructions.pasteTarget}`);
  console.log(``);
  
  // Azure DevOps URLs
  const baseUrl = `https://dev.azure.com/${config.defaultSettings.organization}/${config.defaultSettings.project}`;
  console.log(`🔗 Quick Links:`);
  console.log(`   📊 Test Plans: ${baseUrl}/_testPlans`);
  console.log(`   📈 Specific Plan: ${baseUrl}/_testPlans/execute?planId=${testPlanId}`);
  if (suiteId) {
    console.log(`   📂 Specific Suite: ${baseUrl}/_testPlans/execute?planId=${testPlanId}&suiteId=${suiteId}`);
  }
  console.log(``);
  
  // Next steps
  console.log(`✅ Next Steps:`);
  console.log(`   1. Open Excel file and verify test cases`);
  console.log(`   2. Navigate to Azure DevOps Test Plan ${testPlanId}`);
  console.log(`   3. Create/find suite: "${suiteName}"`);
  console.log(`   4. Use grid method to upload test cases`);
  console.log(`   5. Verify upload completed successfully`);
  console.log(``);
  
  console.log(`🎉 Ready for manual upload to Azure DevOps!`);
}

function updateStoryConfig(storyId: string, updates: Partial<UploadConfig['storyConfigs'][string]>): void {
  const config = loadConfig();
  
  if (!config.storyConfigs[storyId]) {
    config.storyConfigs[storyId] = {
      suiteName: `${storyId} - Story`,
      sprintNumber: 'Current Sprint',
      priority: 'Medium'
    };
  }
  
  config.storyConfigs[storyId] = { ...config.storyConfigs[storyId], ...updates };
  saveConfig(config);
  
  console.log(`✅ Updated configuration for story ${storyId}`);
  console.log(JSON.stringify(config.storyConfigs[storyId], null, 2));
}

function main(): void {
  const args = process.argv.slice(2);
  const command = args[0];
  const storyId = args[1];
  
  if (!command || !storyId) {
    console.log(`Usage: npm run prepare:upload <story-id>`);
    console.log(`   or: npm run config:update <story-id> [--test-plan-id=123] [--suite-id=456]`);
    return;
  }
  
  try {
    if (command === 'prepare' || command === 'upload') {
      generateUploadInstructions(storyId);
    } else if (command === 'config') {
      const testPlanId = args.find(arg => arg.startsWith('--test-plan-id='))?.split('=')[1];
      const suiteId = args.find(arg => arg.startsWith('--suite-id='))?.split('=')[1];
      const suiteName = args.find(arg => arg.startsWith('--suite-name='))?.split('=')[1];
      const sprintNumber = args.find(arg => arg.startsWith('--sprint='))?.split('=')[1];
      
      const updates: Partial<UploadConfig['storyConfigs'][string]> = {};
      if (testPlanId) updates.testPlanId = parseInt(testPlanId);
      if (suiteId) updates.suiteId = parseInt(suiteId);
      if (suiteName) updates.suiteName = suiteName;
      if (sprintNumber) updates.sprintNumber = sprintNumber;
      
      updateStoryConfig(storyId, updates);
    } else {
      console.error(`❌ Unknown command: ${command}`);
    }
  } catch (error) {
    console.error(`❌ Error:`, error instanceof Error ? error.message : String(error));
  }
}

if (require.main === module) {
  main();
}

export {
  loadConfig,
  saveConfig,
  generateUploadInstructions,
  updateStoryConfig,
  findLatestExcelFile
};