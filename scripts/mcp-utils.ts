import { execSync } from 'child_process';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Ensure the MCP environment is ready and return resolved values.
 * Falls back to AZDO_* env vars when ADO_MCP_* are not explicitly set.
 */
export function ensureMcpEnv(): { orgUrl: string; project: string; token: string } {
  const token = normalizeToken(process.env.ADO_MCP_AUTH_TOKEN || process.env.AZDO_PAT || '');
  const project = process.env.ADO_MCP_PROJECT || process.env.AZDO_PROJECT || '';
  const orgUrl =
    process.env.ADO_MCP_ORG_URL ||
    (process.env.AZDO_ORG ? `https://dev.azure.com/${process.env.AZDO_ORG}` : '');

  const errors: string[] = [];
  if (!token) errors.push('ADO_MCP_AUTH_TOKEN (or AZDO_PAT)');
  if (!orgUrl) errors.push('ADO_MCP_ORG_URL (or AZDO_ORG)');
  if (!project) errors.push('ADO_MCP_PROJECT (or AZDO_PROJECT)');

  if (errors.length > 0) {
    throw new Error(`MCP environment not configured: missing ${errors.join(', ')}`);
  }

  // Prime env vars for downstream MCP tools
  if (!process.env.ADO_MCP_AUTH_TOKEN) process.env.ADO_MCP_AUTH_TOKEN = token;
  if (!process.env.ADO_MCP_ORG_URL) process.env.ADO_MCP_ORG_URL = orgUrl;
  if (!process.env.ADO_MCP_PROJECT) process.env.ADO_MCP_PROJECT = project;

  return { orgUrl, project, token };
}

function normalizeToken(token: string): string {
  return token.trim().replace(/^['"]|['"]$/g, '');
}

function isAuthError(error: any): boolean {
  const stderr = error?.stderr?.toString()?.toLowerCase() || '';
  const message = error?.message?.toLowerCase() || '';
  return stderr.includes('401') || stderr.includes('unauthorized') || message.includes('401') || message.includes('unauthorized');
}

function sleepMs(ms: number): void {
  const shared = new Int32Array(new SharedArrayBuffer(4));
  Atomics.wait(shared, 0, 0, ms);
}

/**
 * Execute an MCP CLI command and return trimmed stdout.
 */
export function runMcpCommand(command: string, description: string): string {
  console.log(`\n🔧 ${description} (MCP)...`);
  console.log(`   Command: ${command}`);
  try {
    const output = execSync(command, {
      encoding: 'utf8',
      stdio: 'pipe',
      env: { ...process.env }
    });
    return output.trim();
  } catch (error: any) {
    const stderr = error?.stderr?.toString()?.trim();
    console.error(`❌ MCP command failed: ${description}`);
    if (stderr) console.error(`   ${stderr}`);
    throw error;
  }
}

/**
 * Execute an MCP CLI command with auth-aware retries.
 */
export function runMcpCommandWithRetry(
  command: string,
  description: string,
  options: { retries?: number; retryDelayMs?: number } = {}
): string {
  const retries = options.retries ?? 2;
  const retryDelayMs = options.retryDelayMs ?? 1200;
  let lastError: any;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return runMcpCommand(command, description);
    } catch (error: any) {
      lastError = error;
      if (!isAuthError(error) || attempt === retries) {
        throw error;
      }
      // Refresh env values and retry after a short delay
      ensureMcpEnv();
      sleepMs(retryDelayMs);
    }
  }

  throw lastError;
}

/**
 * Detect whether MCP CLI binaries are on PATH.
 */
export function hasMcpCli(): boolean {
  try {
    const whichCmd = os.platform() === 'win32' ? 'where' : 'which';
    execSync(`${whichCmd} mcp_ado_wit_get_work_item`, { stdio: 'ignore' });
    return true;
  } catch {
    // Fallback: check common install location
    const candidate = path.join(os.homedir(), '.azure-devops', 'mcp', 'bin', os.platform() === 'win32' ? 'mcp_ado_wit_get_work_item.exe' : 'mcp_ado_wit_get_work_item');
    return fs.existsSync(candidate);
  }
}
