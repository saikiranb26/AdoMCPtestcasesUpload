console.log('🔍 INVESTIGATING RECENT CHANGE IN AUTHENTICATION');
console.log('==============================================\n');

console.log('💡 KEY FINDING:');
console.log('Previous working script (Story 178371) now also fails with 401!');
console.log('This indicates a RECENT CHANGE, not a configuration issue.\n');

console.log('🕒 POSSIBLE RECENT CHANGES:');
console.log('===========================');
console.log('1. ⏰ PAT Token Expiration');
console.log('   - Personal Access Tokens typically expire after 30-365 days');
console.log('   - Check token expiration date in Azure DevOps settings');
console.log('');

console.log('2. 🔒 Organization Security Policy Update'); 
console.log('   - Admin may have recently disabled third-party API access');
console.log('   - New conditional access policies applied');
console.log('   - PAT token permissions revoked at org level');
console.log('');

console.log('3. 🔑 Token Scope Modification');
console.log('   - Token permissions may have been changed/revoked');
console.log('   - Account permissions modified by admin');
console.log('');

console.log('4. 🌐 Network/Proxy Changes');
console.log('   - Corporate firewall rules updated');
console.log('   - New network restrictions applied');
console.log('');

console.log('🔧 IMMEDIATE TROUBLESHOOTING STEPS:');
console.log('===================================');
console.log('STEP 1: Check PAT Token Status');
console.log('- Go to: https://dev.azure.com/trintech-coe/_usersSettings/tokens');
console.log('- Verify token is still active and not expired');
console.log('- Check if permissions are still intact');
console.log('');

console.log('STEP 2: Test Browser Access');
console.log('- Verify you can still access Azure DevOps in browser');
console.log('- Check if you can view Story 184374 and Story 178371');
console.log('- Confirm project access is working');
console.log('');

console.log('STEP 3: Create Fresh PAT Token');
console.log('- Generate a completely new PAT token');
console.log('- Use specific scopes: Work Items + Test Management');
console.log('- Test with the new token immediately');
console.log('');

console.log('📊 DIAGNOSIS SUMMARY:');
console.log('=====================');
console.log('Since the SAME script that worked before now fails,');
console.log('this is definitely a recent authentication change.');
console.log('The most likely cause is PAT token expiration.');
console.log('');
console.log('Next step: Please check your PAT token expiration date');
console.log('and create a new token if needed.');

const today = new Date().toISOString().split('T')[0];
console.log(`\nToday's date: ${today}`);
console.log('Compare this with your PAT token expiration date.');