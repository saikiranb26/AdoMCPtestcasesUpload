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
    const coreApi = await connection.getCoreApi();
    const projects = await coreApi.getProjects();
    const match = projects.find(p => p.name?.toLowerCase() === project.toLowerCase());
    if (!match) {
      console.error(`Project '${project}' not found in org '${org}'. Available: ${projects.map(p=>p.name).join(', ')}`);
      process.exit(2);
    }
    console.log(`OK: Connected to org '${org}', project '${match.name}'. MCP server prerequisites satisfied.`);
  } catch (err: any) {
    console.error('Health check failed:', err.message || err);
    process.exit(3);
  }
}

main();
