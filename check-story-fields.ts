import * as azdev from 'azure-devops-node-api';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const authHandler = azdev.getPersonalAccessTokenHandler(ado.pat);
const connection = new azdev.WebApi(ado.orgUrl, authHandler);

async function checkStoryFields() {
    const witApi = await connection.getWorkItemTrackingApi();
    const workItem = await witApi.getWorkItem(184374, undefined, undefined, undefined, ado.project);
    
    console.log('Story Fields:');
    console.log('Product Release:', workItem.fields['Product Release']);
    console.log('Area Path:', workItem.fields['System.AreaPath']);
    console.log('Iteration Path:', workItem.fields['System.IterationPath']);
    console.log('State:', workItem.fields['System.State']);
    
    // Show all custom fields
    console.log('\nAll Custom Fields:');
    Object.keys(workItem.fields).forEach(key => {
        if (!key.startsWith('System.') && !key.startsWith('Microsoft.VSTS.')) {
            console.log(`${key}:`, workItem.fields[key]);
        }
    });
}

checkStoryFields().catch(console.error);
