import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    storyId: 184374
};

async function testAuthentication() {
    try {
        console.log('🔍 Testing authentication and story access...');
        
        const authHandler = azdev.getPersonalAccessTokenHandler(CONFIG.personalAccessToken);
        const connection = new azdev.WebApi(CONFIG.organizationUrl, authHandler);
        
        const witApi = await connection.getWorkItemTrackingApi();
        
        console.log('🔗 Connected to Azure DevOps successfully');
        
        console.log(`📖 Fetching Story ${CONFIG.storyId}...`);
        const story = await witApi.getWorkItem(CONFIG.storyId);
        
        console.log('✅ Story retrieved successfully:');
        console.log(`- Title: ${story.fields?.['System.Title']}`);
        console.log(`- Component: ${story.fields?.['Safe-Trintech.Component']}`);
        console.log(`- Product Release: ${story.fields?.['Safe-Trintech.ProductRelease']}`);
        console.log(`- Area Path: ${story.fields?.['System.AreaPath']}`);
        console.log(`- Iteration: ${story.fields?.['System.IterationPath']}`);
        
    } catch (error: any) {
        console.error('❌ Test failed:', error.message);
        if (error.statusCode) {
            console.error(`Status Code: ${error.statusCode}`);
        }
    }
}

testAuthentication().catch(console.error);
