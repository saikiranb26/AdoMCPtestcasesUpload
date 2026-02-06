import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

const tokens = [getAdoEnv().pat];

async function testTokens() {
    console.log('🔍 Testing available PAT tokens...\n');
    
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (!token) {
            console.log(`Token ${i + 1}: Not available`);
            continue;
        }
        
        try {
            console.log(`Token ${i + 1}: Testing (${token.substring(0, 10)}...)`);
            
            const authHandler = azdev.getPersonalAccessTokenHandler(token);
            const connection = new azdev.WebApi(getAdoEnv().orgUrl, authHandler);
            const witApi = await connection.getWorkItemTrackingApi();
            
            // Try to fetch a simple work item to test auth
            const story = await witApi.getWorkItem(184374);
            
            console.log(`✅ Token ${i + 1}: WORKING - Retrieved story: ${story.fields?.['System.Title']}`);
            return token; // Return the working token
            
        } catch (error: any) {
            console.log(`❌ Token ${i + 1}: Failed - ${error.statusCode || error.message}`);
        }
    }
    
    console.log('\n⚠️ No working tokens found. A new PAT token is required.');
    return null;
}

testTokens().catch(console.error);
