import * as azdev from 'azure-devops-node-api';
import * as https from 'https';
import { getAdoEnv } from './scripts/ado-env';

const token = getAdoEnv().pat;

async function investigateOtherCauses() {
    console.log('🔍 INVESTIGATING NON-TOKEN CAUSES FOR AUTH FAILURE');
    console.log('=================================================\n');
    
    console.log('Since PAT token is confirmed working, checking other causes...\n');
    
    // 1. Check if there's a difference in how we're making requests
    console.log('1. COMPARING REQUEST METHODS:');
    console.log('=============================');
    
    // Test different authentication header formats
    const basicAuth = Buffer.from(':' + token).toString('base64');
    const altAuth1 = Buffer.from(token + ':').toString('base64');
    const altAuth2 = Buffer.from('PAT:' + token).toString('base64');
    
    console.log('Testing different auth header formats...\n');
    
    const authFormats = [
        { name: 'Standard (:token)', auth: basicAuth },
        { name: 'Reverse (token:)', auth: altAuth1 },
        { name: 'PAT prefix (PAT:token)', auth: altAuth2 }
    ];
    
    for (const format of authFormats) {
        try {
            console.log(`Testing: ${format.name}`);
            const result = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'dev.azure.com',
                    port: 443,
                    path: '/trintech-coe/Cadency/_apis/wit/workitems/184374?api-version=6.0',
                    method: 'GET',
                    headers: {
                        'Authorization': `Basic ${format.auth}`,
                        'Content-Type': 'application/json'
                    }
                };
                
                const req = https.request(options, (res) => {
                    console.log(`   Status: ${res.statusCode}`);
                    resolve(res.statusCode);
                });
                
                req.on('error', (e) => {
                    console.log(`   Error: ${e.message}`);
                    reject(e);
                });
                
                req.end();
            });
        } catch (error: any) {
            console.log(`   Failed: ${error.message}`);
        }
        console.log('');
    }
    
    // 2. Check if it's a library version issue
    console.log('2. CHECKING LIBRARY VERSIONS:');
    console.log('==============================');
    try {
        const packageJson = require('../package.json');
        if (packageJson.dependencies && packageJson.dependencies['azure-devops-node-api']) {
            console.log(`Azure DevOps API version: ${packageJson.dependencies['azure-devops-node-api']}`);
        }
        console.log(`Node.js version: ${process.version}`);
    } catch (e) {
        console.log('Could not read package.json');
    }
    console.log('');
    
    // 3. Test if it's a specific API endpoint issue
    console.log('3. TESTING DIFFERENT API ENDPOINTS:');
    console.log('====================================');
    
    const endpoints = [
        // Basic connectivity
        '/_apis',
        '/_apis/connectionData',
        // Project access
        '/_apis/projects',
        '/_apis/projects/Cadency',
        // Work item access
        '/Cadency/_apis/wit/workitems/184374',
        '/Cadency/_apis/wit/workitems/178371'
    ];
    
    for (const endpoint of endpoints) {
        try {
            console.log(`Testing: ${endpoint}`);
            const result = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'dev.azure.com',
                    port: 443,
                    path: `/trintech-coe${endpoint}?api-version=6.0`,
                    method: 'GET',
                    headers: {
                        'Authorization': `Basic ${basicAuth}`
                    }
                };
                
                const req = https.request(options, (res) => {
                    console.log(`   Status: ${res.statusCode}`);
                    if (res.statusCode === 200) {
                        console.log('   ✅ SUCCESS!');
                    }
                    resolve(res.statusCode);
                });
                
                req.on('error', reject);
                req.end();
            });
        } catch (error: any) {
            console.log(`   Failed: ${error.message}`);
        }
        console.log('');
    }
    
    // 4. Check if it's a timing/session issue
    console.log('4. CHECKING FOR TIMING/SESSION ISSUES:');
    console.log('=======================================');
    console.log('Making multiple requests with delays...\n');
    
    for (let i = 1; i <= 3; i++) {
        try {
            console.log(`Request ${i}:`);
            const result = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'dev.azure.com',
                    port: 443,
                    path: '/trintech-coe/_apis/projects?api-version=6.0',
                    method: 'GET',
                    headers: {
                        'Authorization': `Basic ${basicAuth}`,
                        'User-Agent': `Test-Request-${i}`
                    }
                };
                
                const req = https.request(options, (res) => {
                    console.log(`   Status: ${res.statusCode}`);
                    resolve(res.statusCode);
                });
                
                req.on('error', reject);
                req.end();
            });
            
            if (i < 3) {
                console.log('   Waiting 2 seconds...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        } catch (error: any) {
            console.log(`   Failed: ${error.message}`);
        }
        console.log('');
    }
    
    console.log('📋 ANALYSIS RESULTS:');
    console.log('====================');
    console.log('If ALL tests above show 401 errors, this suggests:');
    console.log('1. 🔒 Organization-level policy change (most likely)');
    console.log('2. 🌐 Network/proxy configuration change');  
    console.log('3. 📚 Azure DevOps service-level change');
    console.log('4. 💻 Local environment change (Node.js, libraries)');
    console.log('');
    console.log('If SOME tests work, this suggests:');
    console.log('1. 🎯 Specific API endpoint restrictions');
    console.log('2. 📝 Permission scope limitations');
    console.log('3. 🔧 Authentication format issues');
}

investigateOtherCauses().catch(console.error);
