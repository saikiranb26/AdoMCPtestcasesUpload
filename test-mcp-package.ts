// Test using the @azure-devops/mcp package approach
import { getPersonalAccessTokenHandler, WebApi } from '@azure-devops/mcp/node_modules/azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const token = ado.pat;
const orgUrl = ado.orgUrl;

async function testMcpPackageAuth() {
    console.log('🔧 Testing with @azure-devops/mcp package authentication...');
    console.log('=======================================================\n');
    
    try {
        console.log('Creating auth handler with MCP package...');
        const authHandler = getPersonalAccessTokenHandler(token);
        
        console.log('Creating WebApi connection...');
        const connection = new WebApi(orgUrl, authHandler);
        
        console.log('Getting Work Item Tracking API...');
        const witApi = await connection.getWorkItemTrackingApi();
        
        console.log('Fetching Story 184374...');
        const story = await witApi.getWorkItem(184374);
        
        console.log('✅ SUCCESS with MCP package!');
        console.log(`Story Title: ${story.fields?.['System.Title']}`);
        console.log(`Story State: ${story.fields?.['System.State']}`);
        
        // If this works, try to create a test case
        console.log('\n🎯 Now attempting to create test cases...');
        return true;
        
    } catch (error: any) {
        console.log(`❌ MCP package also failed: ${error.message}`);
        console.log(`Error details: ${JSON.stringify(error, null, 2)}`);
        return false;
    }
}

testMcpPackageAuth().then(success => {
    if (success) {
        console.log('\n🚀 MCP package authentication works! We can proceed with upload.');
    } else {
        console.log('\n🔍 Need to investigate further...');
    }
}).catch(console.error);
