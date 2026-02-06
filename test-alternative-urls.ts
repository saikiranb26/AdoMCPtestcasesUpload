import * as https from 'https';
import { getAdoEnv } from './scripts/ado-env';

const token = getAdoEnv().pat;

async function testAlternativeUrls() {
    console.log('🔗 TESTING ALTERNATIVE AZURE DEVOPS URLS');
    console.log('=========================================\n');
    
    const basicAuth = Buffer.from(':' + token).toString('base64');
    
    const urls = [
        // Current format
        'https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workitems/184374?api-version=6.0',
        // Legacy format
        'https://trintech-coe.visualstudio.com/Cadency/_apis/wit/workitems/184374?api-version=6.0',
        // Alternative dev.azure.com format
        'https://dev.azure.com/trintech-coe/_apis/wit/workitems/184374?api-version=6.0',
        // Test basic organization access
        'https://dev.azure.com/trintech-coe/_apis/projects?api-version=6.0',
        // Test legacy organization access
        'https://trintech-coe.visualstudio.com/_apis/projects?api-version=6.0'
    ];
    
    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        console.log(`${i + 1}. Testing: ${url}`);
        
        try {
            const result = await new Promise((resolve, reject) => {
                const urlObj = new URL(url);
                
                const options = {
                    hostname: urlObj.hostname,
                    port: 443,
                    path: urlObj.pathname + urlObj.search,
                    method: 'GET',
                    headers: {
                        'Authorization': `Basic ${basicAuth}`,
                        'Content-Type': 'application/json',
                        'User-Agent': 'Azure-DevOps-Client'
                    }
                };
                
                const req = https.request(options, (res) => {
                    console.log(`   Status: ${res.statusCode} ${res.statusMessage}`);
                    
                    if (res.headers['www-authenticate']) {
                        console.log(`   WWW-Authenticate: ${res.headers['www-authenticate']}`);
                    }
                    
                    let data = '';
                    res.on('data', (chunk) => data += chunk);
                    res.on('end', () => {
                        if (res.statusCode === 200) {
                            console.log('   ✅ SUCCESS!');
                            try {
                                const parsed = JSON.parse(data);
                                if (parsed.fields && parsed.fields['System.Title']) {
                                    console.log(`   Story: ${parsed.fields['System.Title']}`);
                                } else if (parsed.count !== undefined) {
                                    console.log(`   Projects found: ${parsed.count}`);
                                }
                            } catch (e) {
                                console.log('   Response received but not JSON');
                            }
                        } else if (res.statusCode === 401) {
                            console.log('   ❌ UNAUTHORIZED');
                            if (data && data.length > 0) {
                                try {
                                    const errorData = JSON.parse(data);
                                    console.log(`   Error: ${errorData.message || 'No message'}`);
                                } catch (e) {
                                    console.log(`   Raw response: ${data.substring(0, 100)}...`);
                                }
                            }
                        } else {
                            console.log(`   ❌ Other error: ${res.statusCode}`);
                        }
                        
                        resolve(res.statusCode);
                    });
                });
                
                req.on('error', (e) => {
                    console.log(`   ❌ Request Error: ${e.message}`);
                    reject(e);
                });
                
                req.setTimeout(10000, () => {
                    console.log('   ❌ Timeout');
                    req.destroy();
                    reject(new Error('Timeout'));
                });
                
                req.end();
            });
        } catch (error: any) {
            console.log(`   ❌ Exception: ${error.message}`);
        }
        
        console.log('');
    }
    
    console.log('💡 POTENTIAL SOLUTIONS:');
    console.log('=======================');
    console.log('1. Try regenerating the PAT token with these exact scopes:');
    console.log('   - Work Items (read & write)');
    console.log('   - Test Management (read & write)');
    console.log('   - Project and Team (read)');
    console.log('');
    console.log('2. Check if your organization requires:');
    console.log('   - Specific IP ranges for API access');
    console.log('   - OAuth apps to be approved by admin');
    console.log('   - Third-party application access policy');
    console.log('');
    console.log('3. Verify organization URL format:');
    console.log('   - Current: dev.azure.com/trintech-coe');
    console.log('   - Legacy: trintech-coe.visualstudio.com');
    console.log('');
    console.log('4. If you have admin access, check:');
    console.log('   - Organization Settings → Security → Policies');
    console.log('   - Third-party application access via OAuth');
    console.log('   - Application connection policies');
}

testAlternativeUrls().catch(console.error);
