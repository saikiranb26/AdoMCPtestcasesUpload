import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

async function testAuth() {
    const ado = getAdoEnv();
    const pat = ado.pat;
    const orgUrl = ado.orgUrl;
    
    console.log('🔍 Testing authentication...');
    console.log(`PAT length: ${pat.length}`);
    console.log(`PAT starts with: ${pat.substring(0, 15)}...`);
    console.log(`Organization URL: ${orgUrl}`);
    
    try {
        const authHandler = azdev.getPersonalAccessTokenHandler(pat);
        const connection = new azdev.WebApi(orgUrl, authHandler);
        
        console.log('✅ Connection created successfully');
        
        const witApi = await connection.getWorkItemTrackingApi();
        console.log('✅ WIT API obtained');
        
        // Try to get a simple work item
        console.log('🔍 Attempting to read Story 178371...');
        const workItem = await witApi.getWorkItem(178371);
        
        console.log('✅ SUCCESS! Story retrieved:');
        console.log(`Title: ${workItem.fields?.['System.Title']}`);
        console.log(`Type: ${workItem.fields?.['System.WorkItemType']}`);
        console.log(`State: ${workItem.fields?.['System.State']}`);
        
        // Now try to create a simple test case
        console.log('\n🔍 Attempting to create a test case...');
        
        const testCaseData = [
            { op: 'add', path: '/fields/System.WorkItemType', value: 'Test Case' },
            { op: 'add', path: '/fields/System.Title', value: 'TEST - Authentication Verification for Story 178371' },
            { op: 'add', path: '/fields/System.AreaPath', value: 'Cadency' },
            { op: 'add', path: '/fields/System.IterationPath', value: 'Cadency\\Sprint 88' },
            { op: 'add', path: '/fields/Microsoft.VSTS.TCM.Steps', value: '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Test authentication&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Authentication works&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>' },
            {
                op: 'add',
                path: '/relations/-',
                value: {
                    rel: 'Microsoft.VSTS.Common.TestedBy-Reverse',
                    url: `${orgUrl}/Cadency/_apis/wit/workItems/178371`,
                    attributes: { comment: 'Authentication test case' }
                }
            }
        ];
        
        const result = await witApi.createWorkItem(
            undefined,
            testCaseData,
            'Cadency',
            'Test Case'
        );
        
        console.log('✅ Test case created successfully!');
        console.log(`Test Case ID: ${result.id}`);
        
        // Now try to add it to the suite
        console.log('\n🔍 Attempting to add to test suite...');
        const testApi = await connection.getTestApi();
        
        await testApi.addTestCasesToSuite('Cadency', 178798, 186851, result.id!.toString());
        
        console.log('✅ Test case added to suite successfully!');
        console.log('\n🎉 FULL AUTHENTICATION AND UPLOAD WORKFLOW SUCCESSFUL!');
        console.log(`Created test case ${result.id} and added to Suite 186851`);
        
        return result.id;
        
    } catch (error: any) {
        console.error('❌ Error occurred:');
        console.error(`Type: ${error.constructor.name}`);
        console.error(`Message: ${error.message}`);
        console.error(`Status Code: ${error.statusCode}`);
        console.error(`Status Message: ${error.statusMessage}`);
        
        if (error.response) {
            console.error('Response details:', error.response.statusCode, error.response.statusMessage);
        }
        
        if (error.body) {
            console.error('Error body:', JSON.stringify(error.body, null, 2));
        }
        
        throw error;
    }
}

testAuth().then((testCaseId) => {
    console.log(`\n🎯 If this test worked, we can now create all Story 178371 test cases!`);
    console.log(`Test case created: ${testCaseId}`);
}).catch((error) => {
    console.error('\n❌ Authentication test failed:', error.message);
});
