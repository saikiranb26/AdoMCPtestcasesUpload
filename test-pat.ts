import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

async function testPAT() {
  try {
    console.log("Testing PAT authentication...");
    console.log("Organization:", process.env.AZDO_ORG);
    console.log("Project:", process.env.AZDO_PROJECT);
    console.log("PAT length:", process.env.AZDO_PAT?.length, "characters");
    
    const authHandler = azdev.getPersonalAccessTokenHandler(process.env.AZDO_PAT!);
    const connection = new azdev.WebApi(`https://dev.azure.com/${process.env.AZDO_ORG}`, authHandler);
    
    console.log("Getting Work Item API...");
    const witApi = await connection.getWorkItemTrackingApi();
    
    console.log("Testing with simple query...");
    const story = await witApi.getWorkItem(178371);
    
    console.log(" SUCCESS! PAT is working");
    console.log("Story title:", story.fields?.["System.Title"]);
    
  } catch (error: any) {
    console.log(" PAT Test Failed:", error.message);
    
    if (error.message.includes('401')) {
      console.log("\n Possible fixes:");
      console.log("1. PAT may have expired - check expiration date");
      console.log("2. PAT permissions may need updating:");
      console.log("   - Work Items: Read & Write"); 
      console.log("   - Test Management: Read & Write");
      console.log("3. Organization access may have changed");
    }
  }
}

testPAT();
