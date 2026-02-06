import * as XLSX from 'xlsx';
import * as fs from 'fs';

console.log('🚀 Generating Excel Test Cases for Story 190619 - TDL Edinburgh User Creation Issue');

// Test cases specifically designed for Story 190619 based on the bug details
const testCases = [
  {
    'Title': '190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors',
    'Step Action': '1. Log into TDL as system administrator',
    'Step Result': 'Successfully logged in as system administrator',
    'Priority': 1,
    'Component': 'User Management',
    'Product Release': 'Cadency Edinburgh',
    'Area Path': 'Cadency\\Match',
    'Iteration Path': 'Cadency\\Sprint 91',
    'Description': 'Verify that user creation in TDL environment works without the "Not able to connect to Certification module" error that was reported in the bug.'
  },
  {
    'Title': '190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors',
    'Step Action': '2. Click sys admin drop down and select admin',
    'Step Result': 'Navigated to users window successfully',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors',
    'Step Action': '3. Click New and enter required user criteria (username, email, role)',
    'Step Result': 'User criteria form displays and accepts input without validation errors',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors',
    'Step Action': '4. Click Next to proceed to module selection',
    'Step Result': 'Next button works without any errors or connection issues to Certification module',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors',
    'Step Action': '5. Complete user creation process',
    'Step Result': 'User is created successfully without "Not able to connect to Certification module" error',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
    'Step Action': '1. Log into TDL as system administrator',
    'Step Result': 'Successfully logged in as system administrator',
    'Priority': 1,
    'Component': 'User Management',
    'Product Release': 'Cadency Edinburgh',
    'Area Path': 'Cadency\\Match',
    'Iteration Path': 'Cadency\\Sprint 91',
    'Description': 'Verify user creation with only Close module permissions in TDL environment (no Certification module available).'
  },
  {
    'Title': '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
    'Step Action': '2. Navigate to user management and click New user',
    'Step Result': 'New user creation form displays properly',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
    'Step Action': '3. Fill in required user details and proceed through steps',
    'Step Result': 'Form accepts user details without validation errors',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
    'Step Action': '4. Verify only Close and Trecs Match module options are available',
    'Step Result': 'Only Close and Trecs Match modules are present, Certification module is not available',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
    'Step Action': '5. Select Close module permissions and complete user creation',
    'Step Result': 'User created successfully with Close module access only',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC002: Verify User Creation with Close Module Only in TDL Environment',
    'Step Action': '6. Verify user can login and access Close module',
    'Step Result': 'New user can login and access Close functionality without errors',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '1. Log into TDL as system administrator',
    'Step Result': 'Successfully logged in as system administrator',
    'Priority': 1,
    'Component': 'User Management',
    'Product Release': 'Cadency Edinburgh',
    'Area Path': 'Cadency\\Match',
    'Iteration Path': 'Cadency\\Sprint 91',
    'Description': 'Verify user creation with only Trecs Match module permissions in TDL environment (no Certification module available).'
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '2. Navigate to user management and click New user',
    'Step Result': 'New user creation form displays properly',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '3. Fill in required user details and proceed through steps',
    'Step Result': 'Form accepts user details without validation errors',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '4. Select Trecs Match module permissions for the user',
    'Step Result': 'Trecs Match module permissions are assigned successfully',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '5. Uncheck Disable Match Permissions checkbox if needed',
    'Step Result': 'Match permissions are enabled for the user',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '6. Complete user creation and save',
    'Step Result': 'User created successfully with Trecs Match module access',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment',
    'Step Action': '7. Verify user can login and access Trecs Data Library',
    'Step Result': 'New user can login and land on Trecs Data Library Transactions search window',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '1. Log into TDL as system administrator',
    'Step Result': 'Successfully logged in as system administrator',
    'Priority': 2,
    'Component': 'User Management',
    'Product Release': 'Cadency Edinburgh',
    'Area Path': 'Cadency\\Match',
    'Iteration Path': 'Cadency\\Sprint 91',
    'Description': 'Verify user creation with both Close and Trecs Match module permissions in TDL environment (no Certification module available).'
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '2. Navigate to user management and click New user',
    'Step Result': 'New user creation form displays properly',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '3. Fill in required user details and proceed through steps',
    'Step Result': 'Form accepts user details without validation errors',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '4. Verify both Close and Trecs Match module options are available',
    'Step Result': 'Both Close and Trecs Match modules are present for selection',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '5. Select both Close and Trecs Match module permissions',
    'Step Result': 'Both modules are assigned to the user successfully',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '6. Complete user creation and login with new credentials',
    'Step Result': 'User can login successfully and is prompted to change initial password',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment',
    'Step Action': '7. Verify user has access to both Close and Trecs Match functionalities',
    'Step Result': 'User can access both Close and Trecs Data Library features without errors',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
    'Step Action': '1. Log into TDL as system administrator',
    'Step Result': 'Successfully logged in as system administrator',
    'Priority': 2,
    'Component': 'Configuration',
    'Product Release': 'Cadency Edinburgh',
    'Area Path': 'Cadency\\Match',
    'Iteration Path': 'Cadency\\Sprint 91',
    'Description': 'Verify that TDL environment configuration properly handles the absence of Certification module without throwing connection errors.'
  },
  {
    'Title': '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
    'Step Action': '2. Navigate to user management and click New user',
    'Step Result': 'New user creation form displays properly',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
    'Step Action': '3. Fill in required user details and proceed to module selection',
    'Step Result': 'Form accepts input and navigates to module selection',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
    'Step Action': '4. Attempt to proceed through user creation steps',
    'Step Result': 'System should handle the absence of Certification module gracefully',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
    'Step Action': '5. Verify no Certification module connection errors occur',
    'Step Result': 'No "Not able to connect to Certification module" error is displayed',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  },
  {
    'Title': '190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully',
    'Step Action': '6. Complete user creation if successful',
    'Step Result': 'User creation process completes successfully in TDL environment',
    'Priority': '',
    'Component': '',
    'Product Release': '',
    'Area Path': '',
    'Iteration Path': '',
    'Description': ''
  }
];

console.log(`✅ Generated ${testCases.length} test case steps for Story 190619`);

// Create workbook and worksheet
const workbook = XLSX.utils.book_new();
const worksheet = XLSX.utils.json_to_sheet(testCases);

// Set column widths for better readability  
const columnWidths = [
  { wch: 70 }, // Title
  { wch: 80 }, // Step Action
  { wch: 80 }, // Step Result
  { wch: 10 }, // Priority
  { wch: 20 }, // Component
  { wch: 25 }, // Product Release
  { wch: 20 }, // Area Path
  { wch: 25 }, // Iteration Path
  { wch: 120 } // Description
];

worksheet['!cols'] = columnWidths;

XLSX.utils.book_append_sheet(workbook, worksheet, 'Story 190619 Test Cases');

// Create output directory
const outputDir = './generated-testcases/Story-190619';
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Save the Excel file
const fileName = `${outputDir}/Story-190619-TestCases-${new Date().toISOString().slice(0, 10)}.xlsx`;
XLSX.writeFile(workbook, fileName);

console.log(`📊 Excel file created: ${fileName}`);
console.log('');
console.log('📋 Test Case Summary:');
console.log('- TC001: Basic user creation without Certification module errors (Priority 1)');  
console.log('- TC002: User creation with Close module only (Priority 1)');
console.log('- TC003: User creation with Trecs Match module only (Priority 1)');
console.log('- TC004: User creation with both Close and Trecs Match modules (Priority 2)');
console.log('- TC005: TDL configuration handles missing Certification module gracefully (Priority 2)');
console.log('');
console.log('🎯 All test cases target the specific issue in Story 190619:');
console.log('   "Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue"');
console.log('   Focus: "Not able to connect to Certification module" error');
console.log('   Environment: TDL with only Close and Trecs Match modules (no Certification)');
console.log('');
console.log('📁 Next steps:');
console.log('1. Review the generated Excel file');
console.log('2. Upload test cases to Azure DevOps Test Plan using the appropriate upload script');
console.log('3. Add test cases to Test Suite 191214 in Test Plan 178799');