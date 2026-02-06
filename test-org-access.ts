import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

async function testOrgAccess() {
    const pat = getAdoEnv().pat;
    
    console.log('🔍 Testing organization access...');
    
    // Try different organization URL formats
    const orgUrls = [
        'https://dev.azure.com/trintech-coe',
        'https://trintech-coe.visualstudio.com',
        'https://dev.azure.com/trintech-coe/',
    ];
    
    for (const orgUrl of orgUrls) {
        console.log(`\n📍 Trying: ${orgUrl}`);
        
        try {
            const authHandler = azdev.getPersonalAccessTokenHandler(pat);
            const connection = new azdev.WebApi(orgUrl, authHandler);
            
            // Try to get projects list
            const coreApi = await connection.getCoreApi();
            const projects = await coreApi.getProjects();
            
            console.log(`✅ SUCCESS with ${orgUrl}!`);
            console.log(`Found ${projects.length} projects:`);
            
            projects.forEach(p => {
                console.log(`  - ${p.name} (${p.id})`);
            });
            
            // If we got here, this URL works - let's try the work item API
            console.log(`\n🔍 Testing work item API with this URL...`);
            const witApi = await connection.getWorkItemTrackingApi();
            const workItem = await witApi.getWorkItem(178371);
            
            console.log(`✅ Work item retrieved: ${workItem.fields?.['System.Title']}`);
            
            return { orgUrl, projects, witApi };
            
        } catch (error: any) {
            console.error(`❌ Failed with ${orgUrl}: ${error.message} (${error.statusCode})`);
        }
    }
    
    throw new Error('All organization URLs failed');
}

testOrgAccess().then((result) => {
    console.log(`\n🎉 Found working organization URL: ${result.orgUrl}`);
    console.log(`Projects available: ${result.projects.map(p => p.name).join(', ')}`);
}).catch((error) => {
    console.error('\n❌ All organization access attempts failed');
    console.error('This suggests either:');
    console.error('1. PAT token has insufficient permissions');
    console.error('2. PAT token is for a different organization');
    console.error('3. PAT token has expired');
    console.error('4. Organization name is incorrect');
});
