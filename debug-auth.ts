import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

const token = getAdoEnv().pat;

async function debugAuthentication() {
    try {
        console.log('🔍 Testing token authentication with different approaches...\n');
        
        // Test 1: Basic auth handler creation
        console.log('1. Creating auth handler...');
        const authHandler = azdev.getPersonalAccessTokenHandler(token);
        console.log('✅ Auth handler created successfully');
        
        // Test 2: Try connecting to different organization URLs
        const orgUrls = [
            'https://dev.azure.com/trintech-coe',
            'https://trintech-coe.visualstudio.com'
        ];
        
        for (const orgUrl of orgUrls) {
            try {
                console.log(`\n2. Testing connection to: ${orgUrl}`);
                const connection = new azdev.WebApi(orgUrl, authHandler);
                
                console.log('   - Getting Work Item Tracking API...');
                const witApi = await connection.getWorkItemTrackingApi();
                
                console.log('   - Testing with a simple work item query...');
                // Try to get project info first
                const coreApi = await connection.getCoreApi();
                const projects = await coreApi.getProjects();
                console.log(`   ✅ Found ${projects.length} projects`);
                
                // If we get here, auth is working - try the story
                if (projects.some(p => p.name === 'Cadency')) {
                    console.log('   - Cadency project found, testing story access...');
                    const story = await witApi.getWorkItem(184374);
                    console.log(`   ✅ Story retrieved: ${story.fields?.['System.Title']}`);
                    return true;
                }
                
            } catch (error: any) {
                console.log(`   ❌ Failed with ${orgUrl}: ${error.statusCode} - ${error.message}`);
            }
        }
        
        return false;
        
    } catch (error: any) {
        console.error('❌ Debug failed:', error.message);
        return false;
    }
}

debugAuthentication().then(success => {
    if (success) {
        console.log('\n🎉 Authentication working!');
    } else {
        console.log('\n⚠️ Authentication issues detected. Please verify:');
        console.log('   - Token has correct permissions (Test Management + Work Items)');
        console.log('   - Token is not expired');
        console.log('   - Token has access to trintech-coe organization');
    }
}).catch(console.error);
