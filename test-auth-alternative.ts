// Try using OAuth or interactive authentication instead of PAT
const https = require('https');
import { getAdoEnv } from './scripts/ado-env';

async function testInteractiveAuth() {
    console.log('🔍 TESTING ALTERNATIVE AUTHENTICATION APPROACHES');
    console.log('==============================================\n');
    
    // Try without authentication to see what Azure DevOps expects
    console.log('1. Testing anonymous access to see authentication requirements...');
    
    try {
        const result = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'dev.azure.com',
                port: 443,
                path: '/trintech-coe/_apis/projects?api-version=6.0',
                method: 'GET',
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            };
            
            const req = https.request(options, (res) => {
                console.log(`   Status: ${res.statusCode}`);
                
                if (res.headers['www-authenticate']) {
                    console.log(`   WWW-Authenticate: ${res.headers['www-authenticate']}`);
                }
                
                if (res.headers['x-vss-authenticationschemes']) {
                    console.log(`   Supported Auth Schemes: ${res.headers['x-vss-authenticationschemes']}`);
                }
                
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    console.log(`   Response body length: ${data.length}`);
                    if (data.includes('authentication') || data.includes('login')) {
                        console.log('   Response suggests alternative authentication needed');
                    }
                    resolve({ statusCode: res.statusCode, headers: res.headers, body: data });
                });
            });
            
            req.on('error', reject);
            req.end();
        });
        
        console.log('');
        
    } catch (error) {
        console.log(`   Error: ${error.message}`);
    }
    
    // Try with different API versions
    console.log('2. Testing different API versions...');
    const versions = ['5.0', '5.1', '6.0', '7.0', '7.1'];
    
    const token = getAdoEnv().pat;
    const auth = Buffer.from(':' + token).toString('base64');
    
    for (const version of versions) {
        try {
            const result = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'dev.azure.com',
                    port: 443,
                    path: `/trintech-coe/_apis/projects?api-version=${version}`,
                    method: 'GET',
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Accept': 'application/json'
                    }
                };
                
                const req = https.request(options, (res) => {
                    resolve(res.statusCode);
                });
                
                req.on('error', reject);
                req.end();
            });
            
            console.log(`   API v${version}: ${result === 200 ? '✅ SUCCESS' : `❌ ${result}`}`);
            
        } catch (error) {
            console.log(`   API v${version}: ❌ ERROR`);
        }
    }
    
    console.log('');
    
    // Check if there's a new authentication requirement
    console.log('3. Checking for new authentication requirements...');
    console.log('   This might help identify what changed recently.');
    
    // Check Azure DevOps service status
    console.log('\n💡 NEXT STEPS TO INVESTIGATE:');
    console.log('============================');
    console.log('1. Check Azure DevOps service status: https://status.dev.azure.com/');
    console.log('2. Check if your organization has new security policies');
    console.log('3. Verify if there are new MFA requirements for API access');
    console.log('4. Check if Azure DevOps has deprecated Basic auth for PAT tokens');
    console.log('5. Test if the issue is specific to your user account vs organization-wide');
    
    console.log('\nSince this WAS working before and now fails consistently,');
    console.log('there was likely a recent change at the service or policy level.');
}

testInteractiveAuth().catch(console.error);
