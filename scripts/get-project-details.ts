import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';

dotenv.config();

function getEnv(name: string, required = true): string | undefined {
  const v = process.env[name];
  if (!v && required) {
    console.error(`Missing required env var: ${name}`);
  }
  return v;
}

async function main() {
  const org = getEnv('AZDO_ORG');
  const project = getEnv('AZDO_PROJECT');
  const pat = getEnv('AZDO_PAT');

  if (!org || !project || !pat) {
    process.exit(1);
  }

  const authHandler = azdev.getPersonalAccessTokenHandler(pat);
  const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);

  try {
    // Get Core API
    const coreApi = await connection.getCoreApi();
    
    // Get all projects
    console.log('🏢 AZURE DEVOPS ORGANIZATION DETAILS');
    console.log('=====================================');
    console.log(`Organization: ${org}`);
    console.log(`URL: https://dev.azure.com/${org}`);
    console.log('');

    const projects = await coreApi.getProjects();
    console.log('📋 PROJECTS IN ORGANIZATION');
    console.log('===========================');
    console.log(`Total Projects: ${projects.length}`);
    console.log('');

    for (const proj of projects) {
      const isTarget = proj.name?.toLowerCase() === project.toLowerCase();
      console.log(`${isTarget ? '👉' : '  '} ${proj.name}`);
      if (isTarget) {
        console.log(`     ID: ${proj.id}`);
        console.log(`     Description: ${proj.description || 'No description'}`);
        console.log(`     State: ${proj.state}`);
        console.log(`     Visibility: ${proj.visibility}`);
        console.log(`     Last Update: ${proj.lastUpdateTime}`);
        
        // Get teams for this project
        try {
          const teams = await coreApi.getTeams(proj.id!);
          console.log(`     Teams (${teams.length}):`);
          teams.forEach(team => {
            console.log(`       - ${team.name} (${team.id})`);
          });
        } catch (err) {
          console.log('     Teams: Unable to fetch');
        }

        // Get repositories
        try {
          const gitApi = await connection.getGitApi();
          const repos = await gitApi.getRepositories(proj.id!);
          console.log(`     Repositories (${repos.length}):`);
          repos.forEach(repo => {
            console.log(`       - ${repo.name} (${repo.defaultBranch})`);
          });
        } catch (err) {
          console.log('     Repositories: Unable to fetch');
        }
      }
    }

    console.log('');
    console.log('✅ Connection Status: SUCCESS');
    console.log('✅ MCP Server Prerequisites: SATISFIED');

  } catch (err: any) {
    console.error('❌ Failed to fetch project details:', err.message || err);
    process.exit(1);
  }
}

main();