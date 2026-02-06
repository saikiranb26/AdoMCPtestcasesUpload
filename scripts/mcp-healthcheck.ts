import * as dotenv from 'dotenv';
import { ensureMcpEnv, hasMcpCli, runMcpCommandWithRetry } from './mcp-utils';

dotenv.config();

function main(): void {
  if (!hasMcpCli()) {
    console.error('❌ MCP CLI not found on PATH.');
    process.exit(1);
  }

  const { project, orgUrl } = ensureMcpEnv();
  console.log('✅ MCP environment loaded');
  console.log(`   Org URL: ${orgUrl}`);
  console.log(`   Project: ${project}`);

  const command = `mcp_ado_wit_list_work_items --project "${project}" --top 1 --output json`;
  runMcpCommandWithRetry(command, 'MCP auth validation');
  console.log('✅ MCP auth validated (work item read access ok).');
}

main();
