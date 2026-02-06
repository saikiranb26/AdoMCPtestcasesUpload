import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function addTestCasesToSuite() {
  try {
    const org = process.env.AZDO_ORG!;
    const pat = process.env.AZDO_PAT!;
    const project = process.env.AZDO_PROJECT!;

    const authHandler = azdev.getPersonalAccessTokenHandler(pat);
    const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
    const testApi = await connection.getTestApi();

    console.log(" Adding created test cases to Suite 186125...");
    
    // The test case IDs we just created
    const testCaseIds = [186140, 186141, 186142, 186143];
    const testPlanId = 178798;
    const suiteId = 186125;
    
    console.log(` Test Cases to add: ${testCaseIds.join(', ')}`);
    console.log(` Target: Test Plan ${testPlanId}, Suite ${suiteId}`);
    
    // Add each test case to the suite
    for (const testCaseId of testCaseIds) {
      try {
        console.log(`\n Adding test case ${testCaseId} to suite...`);
        
        // Create the test case reference for the suite
        const suiteTestCaseRequest = [{
          workItem: {
            id: testCaseId
          }
        }];
        
        await testApi.addTestCasesToSuite(project, testPlanId, suiteId, suiteTestCaseRequest.map(tc => tc.workItem.id.toString()));
        
        console.log(` Successfully added test case ${testCaseId} to suite 186125`);
        
      } catch (error: any) {
        console.log(` Failed to add test case ${testCaseId}: ${error.message}`);
        
        // Try alternative approach using REST API
        if (error.message.includes('not found') || error.message.includes('invalid')) {
          console.log(` Trying alternative approach for test case ${testCaseId}...`);
          
          try {
            // Use direct REST API call
            const headers = {
              'Authorization': `Basic ${Buffer.from(':' + pat).toString('base64')}`,
              'Content-Type': 'application/json'
            };
            
            const url = `https://dev.azure.com/${org}/${project}/_apis/test/Plans/${testPlanId}/Suites/${suiteId}/testcases/${testCaseId}?api-version=6.0`;
            
            const response = await fetch(url, {
              method: 'POST',
              headers: headers
            });
            
            if (response.ok) {
              console.log(` Successfully added test case ${testCaseId} via REST API`);
            } else {
              console.log(` REST API also failed for test case ${testCaseId}: ${response.status}`);
            }
            
          } catch (restError: any) {
            console.log(` REST API error for test case ${testCaseId}: ${restError.message}`);
          }
        }
      }
    }
    
    console.log(`\n SUITE ADDITION COMPLETE!`);
    console.log(` Check Suite 186125: https://dev.azure.com/trintech-coe/Cadency/_testPlans/execute?planId=178798&suiteId=186125`);
    
  } catch (error: any) {
    console.error(' Error:', error.message);
  }
}

addTestCasesToSuite();
