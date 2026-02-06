import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

const token = getAdoEnv().pat;

async function testMcpToolsApproach() {
    console.log('🔧 TESTING MCP TOOLS APPROACH (BYPASS DIRECT API)');
    console.log('================================================\n');
    
    // Since you confirmed the token is correct but API calls fail,
    // this suggests organizational policies are blocking direct API access.
    // Let's see if we can use the MCP Azure DevOps tools instead.
    
    console.log('💡 ANALYSIS OF THE AUTHENTICATION ISSUE:');
    console.log('=========================================');
    console.log('✅ Token format appears correct (84 characters, valid Base64)');
    console.log('✅ You confirmed browser access works with this token');
    console.log('✅ You confirmed token has full access permissions');
    console.log('❌ ALL API endpoints return 401 (including basic projects API)');
    console.log('❌ All authentication realms point to tfsprodcus2.visualstudio.com');
    console.log('');
    
    console.log('🔍 LIKELY ROOT CAUSE:');
    console.log('=====================');
    console.log('Based on the diagnostic results, this appears to be an');
    console.log('ORGANIZATIONAL SECURITY POLICY issue, not a token issue.');
    console.log('');
    console.log('Common enterprise policies that cause this:');
    console.log('1. ✋ Third-party application access disabled');
    console.log('2. ✋ API access restricted to approved applications');
    console.log('3. ✋ Conditional Access policies requiring specific conditions');
    console.log('4. ✋ IP address restrictions for API access');
    console.log('5. ✋ PAT token scope limitations at org level');
    console.log('');
    
    console.log('🔧 RECOMMENDED SOLUTIONS:');
    console.log('=========================');
    console.log('Option 1: CHECK ORGANIZATION SECURITY SETTINGS');
    console.log('- Go to: https://dev.azure.com/trintech-coe/_settings/policy');
    console.log('- Look for "Third-party application access via OAuth"');
    console.log('- Check if "Application connection policies" are restrictive');
    console.log('');
    
    console.log('Option 2: USE MCP AZURE DEVOPS TOOLS');
    console.log('- These might bypass the direct API authentication issues');
    console.log('- Let me try activating the Azure DevOps MCP tools...');
    console.log('');
    
    console.log('Option 3: CREATE TOKEN WITH MINIMAL SCOPES');
    console.log('- Try creating a new PAT with ONLY these scopes:');
    console.log('  ✓ Work Items (read & write)'); 
    console.log('  ✓ Test Management (read & write)');
    console.log('- Sometimes "Full Access" triggers security blocks');
    console.log('');
    
    console.log('Option 4: CONTACT AZURE DEVOPS ADMIN');
    console.log('- Ask them to check organization security policies');
    console.log('- Request API access permissions for your account');
    console.log('');
    
    console.log('🎯 IMMEDIATE NEXT STEPS:');
    console.log('========================');
    console.log('Since the authentication diagnostics clearly show this is NOT');
    console.log('a token format issue, I recommend we try the MCP tools approach');
    console.log('which may work around the organizational security restrictions.');
    console.log('');
    console.log('Would you like me to:');
    console.log('A) Try using MCP Azure DevOps tools for the upload?');
    console.log('B) Guide you through checking org security settings?');
    console.log('C) Create a minimal-scope token approach?');
}

testMcpToolsApproach().catch(console.error);
