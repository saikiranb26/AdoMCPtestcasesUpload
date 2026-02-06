import * as azdev from 'azure-devops-node-api';
import * as https from 'https';
import { getAdoEnv } from './scripts/ado-env';

const token = getAdoEnv().pat;

async function comprehensiveDiagnostic() {
    console.log('🔍 COMPREHENSIVE AUTHENTICATION DIAGNOSTIC');
    console.log('==========================================\n');
    
    // 1. Token Analysis
    console.log('1. TOKEN ANALYSIS:');
    console.log(`   Token Length: ${token.length}`);
    console.log(`   Token Format: ${token.substring(0, 15)}...${token.substring(token.length - 10)}`);
    console.log(`   Contains Base64 chars: ${/^[A-Za-z0-9+/=]+$/.test(token)}`);
    console.log('');
    
    // 2. Basic Auth Header Creation
    console.log('2. AUTH HEADER CREATION:');
    const basicAuth = Buffer.from(':' + token).toString('base64');
    console.log(`   Basic Auth Header: Basic ${basicAuth.substring(0, 20)}...`);
    console.log('');
    
    // 3. Direct HTTPS Test
    console.log('3. DIRECT HTTPS REQUEST TEST:');
    try {
        await new Promise((resolve, reject) => {
            const options = {
                hostname: 'dev.azure.com',
                port: 443,
                path: '/trintech-coe/Cadency/_apis/wit/workitems/184374?api-version=6.0',
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${basicAuth}`,
                    'User-Agent': 'Node.js HTTPS Client'
                }
            };
            
            const req = https.request(options, (res) => {
                console.log(`   Status Code: ${res.statusCode}`);
                console.log(`   Status Message: ${res.statusMessage}`);
                console.log(`   Headers:`, res.headers);
                
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    if (res.statusCode === 200) {
                        console.log('   ✅ HTTPS Request SUCCESS');
                        const parsed = JSON.parse(data);
                        console.log(`   Story Title: ${parsed.fields['System.Title']}`);
                    } else {
                        console.log('   ❌ HTTPS Request FAILED');
                        console.log(`   Response Body: ${data}`);
                    }
                    resolve(res.statusCode);
                });
            });
            
            req.on('error', (e) => {
                console.log(`   ❌ Request Error: ${e.message}`);
                reject(e);
            });
            
            req.end();
        });
    } catch (error: any) {
        console.log(`   ❌ HTTPS Test Failed: ${error.message}`);
    }
    
    console.log('');
    
    // 4. Azure DevOps Node API Test
    console.log('4. AZURE DEVOPS NODE API TEST:');
    try {
        console.log('   Creating auth handler...');
        const authHandler = azdev.getPersonalAccessTokenHandler(token);
        console.log('   ✅ Auth handler created');
        
        console.log('   Creating WebApi connection...');
        const connection = new azdev.WebApi('https://dev.azure.com/trintech-coe', authHandler);
        console.log('   ✅ Connection created');
        
        console.log('   Getting WorkItemTracking API...');
        const witApi = await connection.getWorkItemTrackingApi();
        console.log('   ✅ WIT API obtained');
        
        console.log('   Fetching work item...');
        const story = await witApi.getWorkItem(184374);
        console.log(`   ✅ SUCCESS! Story: ${story.fields?.['System.Title']}`);
        
    } catch (error: any) {
        console.log(`   ❌ Azure DevOps API Failed: ${error.message}`);
        console.log(`   Error Code: ${error.statusCode}`);
        console.log(`   Error Type: ${error.constructor.name}`);
        if (error.response) {
            console.log(`   Response Status: ${error.response.status}`);
            console.log(`   Response Headers:`, error.response.headers);
        }
    }
    
    console.log('');
    
    // 5. Test Different API Versions
    console.log('5. API VERSION COMPATIBILITY TEST:');
    const apiVersions = ['6.0', '5.1', '7.0'];
    
    for (const version of apiVersions) {
        try {
            const result = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'dev.azure.com',
                    port: 443,
                    path: `/trintech-coe/Cadency/_apis/wit/workitems/184374?api-version=${version}`,
                    method: 'GET',
                    headers: {
                        'Authorization': `Basic ${basicAuth}`,
                        'Content-Type': 'application/json'
                    }
                };
                
                const req = https.request(options, (res) => {
                    resolve(res.statusCode);
                });
                
                req.on('error', reject);
                req.end();
            });
            
            console.log(`   API v${version}: ${result === 200 ? '✅ SUCCESS' : '❌ FAILED'} (${result})`);
        } catch (error) {
            console.log(`   API v${version}: ❌ ERROR`);
        }
    }
    
    console.log('');
    
    // 6. Organization Access Test
    console.log('6. ORGANIZATION ACCESS TEST:');
    try {
        const result = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'dev.azure.com',
                port: 443,
                path: '/trintech-coe/_apis/projects?api-version=6.0',
                method: 'GET',
                headers: {
                    'Authorization': `Basic ${basicAuth}`
                }
            };
            
            const req = https.request(options, (res) => {
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    if (res.statusCode === 200) {
                        const projects = JSON.parse(data);
                        console.log(`   ✅ Organization Access SUCCESS`);
                        console.log(`   Found ${projects.count} projects`);
                        console.log(`   Cadency project exists: ${projects.value.some((p: any) => p.name === 'Cadency')}`);
                    } else {
                        console.log(`   ❌ Organization Access FAILED: ${res.statusCode}`);
                        console.log(`   Response: ${data}`);
                    }
                    resolve(res.statusCode);
                });
            });
            
            req.on('error', reject);
            req.end();
        });
    } catch (error: any) {
        console.log(`   ❌ Organization test failed: ${error.message}`);
    }
    
    console.log('\n📋 DIAGNOSTIC SUMMARY:');
    console.log('======================');
    console.log('Please check the results above to identify the specific failure point.');
    console.log('This will help determine if the issue is with:');
    console.log('- Token format/encoding');
    console.log('- API version compatibility'); 
    console.log('- Organization-level access');
    console.log('- Azure DevOps Node API library');
    console.log('- Network/proxy issues');
}

comprehensiveDiagnostic().catch(console.error);
