import * as fs from 'fs';
import * as path from 'path';

type AdoEnv = {
  org: string;
  project: string;
  pat: string;
  orgUrl: string;
  testPlanId?: number;
  suiteId?: number;
};

function loadDotEnv(): void {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.trim().startsWith('#')) continue;
    const match = line.match(/^([^=]+)=(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    const value = match[2].trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

export function getAdoEnv(options: { requirePlanAndSuite?: boolean } = {}): AdoEnv {
  loadDotEnv();

  const org = process.env.AZDO_ORG || process.env.ADO_MCP_ORG || '';
  const project = process.env.AZDO_PROJECT || process.env.ADO_MCP_PROJECT || '';
  const pat = (process.env.AZDO_PAT || process.env.ADO_MCP_AUTH_TOKEN || '').trim().replace(/^['"]|['"]$/g, '');
  const orgUrl = process.env.ADO_MCP_ORG_URL || (org ? `https://dev.azure.com/${org}` : '');
  const testPlanId = process.env.AZDO_TESTPLAN_ID ? Number(process.env.AZDO_TESTPLAN_ID) : undefined;
  const suiteId = process.env.AZDO_SUITE_ID ? Number(process.env.AZDO_SUITE_ID) : undefined;

  if (!org || !project || !pat) {
    const missing: string[] = [];
    if (!org) missing.push('AZDO_ORG (or ADO_MCP_ORG)');
    if (!project) missing.push('AZDO_PROJECT (or ADO_MCP_PROJECT)');
    if (!pat) missing.push('AZDO_PAT (or ADO_MCP_AUTH_TOKEN)');
    throw new Error(`Missing Azure DevOps environment variables: ${missing.join(', ')}`);
  }

  if (options.requirePlanAndSuite) {
    const missing: string[] = [];
    if (!testPlanId) missing.push('AZDO_TESTPLAN_ID');
    if (!suiteId) missing.push('AZDO_SUITE_ID');
    if (missing.length > 0) {
      throw new Error(`Missing Azure DevOps environment variables: ${missing.join(', ')}`);
    }
  }

  return { org, project, pat, orgUrl, testPlanId, suiteId };
}
