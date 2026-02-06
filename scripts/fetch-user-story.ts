const dotenv = require('dotenv');
const azdev = require('azure-devops-node-api');

dotenv.config();

interface UserStoryDetails {
  id: number;
  title: string;
  description: string;
  acceptanceCriteria: string;
  state: string;
  priority: string;
  storyPoints: number;
  assignedTo: string;
  iteration: string;
  area: string;
  tags: string[];
}

function getEnv(name: string, required = true): string | undefined {
  const v = process.env[name];
  if (!v && required) {
    console.error(`Missing required env var: ${name}`);
  }
  return v;
}

async function fetchUserStory(workItemId: number): Promise<UserStoryDetails | null> {
  console.log('🔍 Loading environment variables...');
  const org = getEnv('AZDO_ORG');
  const project = getEnv('AZDO_PROJECT');
  const pat = getEnv('AZDO_PAT');

  console.log(`Organization: ${org}`);
  console.log(`Project: ${project}`);
  console.log(`PAT length: ${pat?.length || 0} characters`);

  if (!org || !project || !pat) {
    console.error('❌ Missing required environment variables');
    return null;
  }

  console.log('🔐 Authenticating with Azure DevOps...');
  const authHandler = azdev.getPersonalAccessTokenHandler(pat);
  const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);

  try {
    console.log('🌐 Getting Work Item Tracking API...');
    const witApi = await connection.getWorkItemTrackingApi();
    
    console.log(`📋 Fetching work item ${workItemId}...`);
    // Fetch work item with all fields
    const workItem = await witApi.getWorkItem(workItemId, undefined, undefined, undefined);
    
    if (!workItem || !workItem.fields) {
      console.error(`Work item ${workItemId} not found or has no fields`);
      return null;
    }

    const fields = workItem.fields;
    
    // Extract user story details
    const userStory: UserStoryDetails = {
      id: workItemId,
      title: fields['System.Title'] || 'No title',
      description: fields['System.Description'] || 'No description',
      acceptanceCriteria: fields['Microsoft.VSTS.Common.AcceptanceCriteria'] || 'No acceptance criteria defined',
      state: fields['System.State'] || 'Unknown',
      priority: fields['Microsoft.VSTS.Common.Priority'] || 'Unknown',
      storyPoints: fields['Microsoft.VSTS.Scheduling.StoryPoints'] || 0,
      assignedTo: fields['System.AssignedTo']?.displayName || 'Unassigned',
      iteration: fields['System.IterationPath'] || 'No iteration',
      area: fields['System.AreaPath'] || 'No area',
      tags: fields['System.Tags'] ? fields['System.Tags'].split(';').map((tag: string) => tag.trim()) : []
    };

    return userStory;
    
  } catch (error: any) {
    console.error('Error fetching user story:', error.message);
    return null;
  }
}

function formatUserStoryForPrompt(story: UserStoryDetails): string {
  return `
# User Story Details for Test Case Generation

## Story Information
- **User Story ID**: ${story.id}
- **Title**: ${story.title}
- **State**: ${story.state}
- **Priority**: ${story.priority}
- **Story Points**: ${story.storyPoints}
- **Assigned To**: ${story.assignedTo}
- **Sprint/Iteration**: ${story.iteration}
- **Area Path**: ${story.area}
- **Tags**: ${story.tags.join(', ') || 'None'}

## Story Description
${story.description}

## Acceptance Criteria
${story.acceptanceCriteria}

---

**Instructions**: Use the above user story details to generate comprehensive test cases following the test case generation prompt template. Ensure each acceptance criterion is covered with appropriate positive, negative, and edge case scenarios.
`;
}

async function main() {
  try {
    const workItemId = process.argv[2];
    
    if (!workItemId) {
      console.log('Usage: npm run fetch:story <work-item-id>');
      console.log('Example: npm run fetch:story 12345');
      process.exit(1);
    }

    const id = parseInt(workItemId);
    if (isNaN(id)) {
      console.error('Work item ID must be a number');
      process.exit(1);
    }

    console.log(`🔍 Fetching user story ${id} from Azure DevOps...`);
    
    const story = await fetchUserStory(id);
    
    if (!story) {
      console.error('❌ Failed to fetch user story details');
      process.exit(1);
    }

    console.log('✅ User story fetched successfully!\n');
    console.log('📋 FORMATTED FOR COPILOT PROMPT:');
    console.log('================================');
    console.log(formatUserStoryForPrompt(story));
    console.log('================================');
    console.log('\n💡 Copy the above content and paste it into GitHub Copilot Chat');
    console.log('💡 Then ask: "Generate test cases using the generate-testcases-from-story prompt"');
  } catch (error) {
    console.error('❌ Script execution failed:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// Execute main function
main().catch(error => {
  console.error('❌ Unhandled error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});