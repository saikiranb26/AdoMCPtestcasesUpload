import * as https from 'https';
import * as fs from 'fs';

function makeAuthenticatedRequest(url: string, pat: string, method: string = 'GET', data?: any): Promise<any> {
    return new Promise((resolve, reject) => {
        const auth = Buffer.from(`:${pat}`).toString('base64');
        
        const urlObj = new URL(url);
        const options = {
            hostname: urlObj.hostname,
            port: 443,
            path: urlObj.pathname + urlObj.search,
            method: method,
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'User-Agent': 'nodejs-test'
            }
        };

        if (data && method !== 'GET') {
            const postData = JSON.stringify(data);
            options.headers['Content-Length'] = Buffer.byteLength(postData);
        }

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log(`Response status: ${res.statusCode}`);
                console.log(`Response headers:`, res.headers);
                
                if (res.statusCode === 200 || res.statusCode === 201) {
                    try {
                        resolve(JSON.parse(body));
                    } catch (e) {
                        resolve(body);
                    }
                } else {
                    console.error(`Error response body: ${body}`);
                    reject(new Error(`HTTP ${res.statusCode}: ${body}`));
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (data && method !== 'GET') {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

async function testDirectApiCall() {
    const pat = process.env.AZDO_PAT!;
    console.log('🔍 Testing direct HTTPS API call...');
    console.log(`PAT token length: ${pat.length}`);
    
    try {
        // Test 1: Get organization projects
        console.log('\n📍 Test 1: Getting organization projects...');
        const projectsUrl = 'https://dev.azure.com/trintech-coe/_apis/projects?api-version=6.0';
        const projects = await makeAuthenticatedRequest(projectsUrl, pat);
        
        console.log('✅ Projects API call successful!');
        console.log(`Found ${projects.count} projects:`);
        projects.value.forEach((p: any) => {
            console.log(`  - ${p.name}`);
        });
        
        // Test 2: Get specific work item
        console.log('\n📍 Test 2: Getting Story 178371...');
        const workItemUrl = 'https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workitems/178371?api-version=6.0';
        const workItem = await makeAuthenticatedRequest(workItemUrl, pat);
        
        console.log('✅ Work item API call successful!');
        console.log(`Title: ${workItem.fields['System.Title']}`);
        console.log(`Type: ${workItem.fields['System.WorkItemType']}`);
        
        // Test 3: Create a test case
        console.log('\n📍 Test 3: Creating a test case...');
        const createUrl = 'https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workitems/$Test%20Case?api-version=6.0';
        
        const testCaseData = [
            { op: 'add', path: '/fields/System.Title', value: 'Direct API Test - Story 178371' },
            { op: 'add', path: '/fields/System.AreaPath', value: 'Cadency' },
            { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Direct API test&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Should work&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>' },
        ];
        
        const newTestCase = await makeAuthenticatedRequest(createUrl, pat, 'POST', testCaseData);
        
        console.log('✅ Test case creation successful!');
        console.log(`Created Test Case ID: ${newTestCase.id}`);
        
        // Test 4: Add to suite
        console.log('\n📍 Test 4: Adding to test suite...');
        const addToSuiteUrl = `https://dev.azure.com/trintech-coe/Cadency/_apis/test/Plans/178798/Suites/186851/testcases/${newTestCase.id}?api-version=6.0`;
        
        await makeAuthenticatedRequest(addToSuiteUrl, pat, 'POST', {});
        
        console.log('✅ Added to test suite successfully!');
        
        console.log('\n🎉 ALL TESTS PASSED! The direct API approach works.');
        console.log('Now we can proceed with bulk test case creation for Story 178371.');
        
        return newTestCase.id;
        
    } catch (error: any) {
        console.error(`❌ Direct API test failed: ${error.message}`);
        throw error;
    }
}

testDirectApiCall().then((testCaseId) => {
    console.log(`\n✅ Success! Test case ${testCaseId} created and added to suite.`);
    console.log('Ready to proceed with full Story 178371 test case creation.');
}).catch((error) => {
    console.error('\n❌ Direct API approach also failed:', error.message);
});