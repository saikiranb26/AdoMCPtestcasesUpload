import fetch from 'node-fetch';
import { getAdoEnv } from './scripts/ado-env';

const ado = getAdoEnv();
const CONFIG = {
    organizationUrl: ado.orgUrl,
    personalAccessToken: ado.pat,
    project: ado.project,
    apiVersion: '7.0'
};

async function fetchStoryDirectly(storyId: number) {
    if (!CONFIG.personalAccessToken) {
        throw new Error('Missing AZDO_PAT environment variable');
    }

    const url = `${CONFIG.organizationUrl}/${CONFIG.project}/_apis/wit/workitems/${storyId}?api-version=${CONFIG.apiVersion}&$expand=all`;
    
    const authString = Buffer.from(`:${CONFIG.personalAccessToken}`).toString('base64');
    
    try {
        console.log(`🔗 Fetching Story ${storyId} from Azure DevOps...`);
        console.log(`URL: ${url}`);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${authString}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const workItem: any = await response.json();
        
        console.log(`✅ Successfully fetched Story ${storyId}`);
        console.log(`Title: ${workItem.fields['System.Title']}`);
        
        return {
            id: workItem.id,
            title: workItem.fields['System.Title'] || '',
            description: workItem.fields['System.Description'] || '',
            acceptanceCriteria: workItem.fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || '',
            state: workItem.fields['System.State'] || '',
            priority: workItem.fields['Microsoft.VSTS.Common.Priority'] || 2,
            areaPath: workItem.fields['System.AreaPath'] || 'Cadency',
            iterationPath: workItem.fields['System.IterationPath'] || 'Cadency\\Sprint 88',
            tags: workItem.fields['System.Tags'] || '',
            assignedTo: workItem.fields['System.AssignedTo']?.displayName || '',
            createdBy: workItem.fields['System.CreatedBy']?.displayName || '',
            workItemType: workItem.fields['System.WorkItemType'] || 'User Story'
        };
        
    } catch (error) {
        console.error(`❌ Failed to fetch Story ${storyId}:`, error);
        throw error;
    }
}

// Test the fetch
if (require.main === module) {
    fetchStoryDirectly(190619)
        .then((story) => {
            console.log('\n📋 Story Details:');
            console.log(`ID: ${story.id}`);
            console.log(`Title: ${story.title}`);
            console.log(`State: ${story.state}`);
            console.log(`Priority: ${story.priority}`);
            console.log(`Area Path: ${story.areaPath}`);
            console.log(`Iteration: ${story.iterationPath}`);
            console.log(`Description: ${story.description.substring(0, 200)}...`);
            if (story.acceptanceCriteria) {
                console.log(`Acceptance Criteria: ${story.acceptanceCriteria.substring(0, 200)}...`);
            }
        })
        .catch((error) => {
            console.error('Failed to fetch story:', error.message);
        });
}

export { fetchStoryDirectly, CONFIG };
