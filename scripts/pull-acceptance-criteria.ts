import * as dotenv from 'dotenv';
import * as azdev from 'azure-devops-node-api';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore - turndown has no bundled types, lightweight usage is fine
import TurndownService from 'turndown';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve } from 'path';

dotenv.config();

interface Args { id: number; outDir: string; }

function parseArgs(): Args {
  const idIndex = process.argv.indexOf('--id');
  if (idIndex === -1 || !process.argv[idIndex + 1]) {
    console.error('Usage: ts-node scripts/pull-acceptance-criteria.ts --id <WorkItemId> [--outDir docs/stories]');
    process.exit(1);
  }
  const id = Number(process.argv[idIndex + 1]);
  if (Number.isNaN(id)) {
    console.error('Work item id must be a number.');
    process.exit(1);
  }
  const outDirIndex = process.argv.indexOf('--outDir');
  const outDir = outDirIndex !== -1 && process.argv[outDirIndex + 1] ? process.argv[outDirIndex + 1] : 'docs/stories';
  return { id, outDir };
}

function getEnv(name: string, required = true): string | undefined {
  const v = process.env[name];
  if (!v && required) {
    console.error(`Missing env var: ${name}`);
  }
  return v;
}

async function fetchWorkItem(id: number) {
  const org = getEnv('AZDO_ORG');
  const pat = getEnv('AZDO_PAT');
  if (!org || !pat) process.exit(2);
  const authHandler = azdev.getPersonalAccessTokenHandler(pat);
  const connection = new azdev.WebApi(`https://dev.azure.com/${org}`, authHandler);
  const witApi = await connection.getWorkItemTrackingApi();
  const fields = [
    'System.Id',
    'System.WorkItemType',
    'System.Title',
    'System.Description',
    'Microsoft.VSTS.Common.AcceptanceCriteria'
  ];
  return witApi.getWorkItem(id, fields);
}

function extractAcceptanceCriteria(workItem: any): { criteria: string[]; raw: string } {
  const td = new TurndownService();
  const fieldValue = workItem.fields?.['Microsoft.VSTS.Common.AcceptanceCriteria'];
  let htmlSource: string | undefined = fieldValue;
  if (!htmlSource) {
    // Fallback to description parsing
    htmlSource = workItem.fields?.['System.Description'];
  }
  if (!htmlSource) return { criteria: [], raw: '' };
  const markdown = td.turndown(htmlSource);
  // Attempt to locate acceptance criteria lines (prefix AC or bullet lists under a heading containing 'Acceptance Criteria')
  const lines = markdown.split(/\r?\n/);
  const criteria: string[] = [];
  let inSection = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^#+\s+acceptance criteria/i.test(trimmed)) {
      inSection = true;
      continue;
    }
    if (inSection && /^#+\s+/.test(trimmed)) {
      // next heading ends section
      inSection = false;
    }
    if (/^(AC\d+[:\-]|\*\s|\-\s)/i.test(trimmed)) {
      // Clean prefix
      const cleaned = trimmed.replace(/^AC(\d+)[:\-]\s*/i, 'AC$1: ').replace(/^[-*]\s*/, '').trim();
      criteria.push(cleaned);
    } else if (inSection && trimmed.length > 0) {
      criteria.push(trimmed);
    }
  }
  // Deduplicate & normalize
  const normalized = [...new Set(criteria.map(c => c.replace(/\s+/g, ' ').trim()))];
  return { criteria: normalized, raw: markdown };
}

function buildMarkdown(workItem: any, criteria: string[], raw: string): string {
  const id = workItem.id;
  const title = workItem.fields['System.Title'];
  const type = workItem.fields['System.WorkItemType'];
  const storyId = `${type}-${id}`;
  const acBlock = criteria.length
    ? criteria.map((c, i) => `AC${i + 1}: ${c.replace(/^AC\d+:\s*/i, '')}`).join('\n')
    : 'AC1: <NONE EXTRACTED>';
  return `# ${storyId}: ${title}\n\n## Acceptance Criteria\n${acBlock}\n\n## Source Work Item\nID: ${id}\nType: ${type}\n\n## Raw Extract (Markdown)\n\n<details>\n<summary>Show Raw</summary>\n\n${raw}\n\n</details>\n`;
}

async function main() {
  const { id, outDir } = parseArgs();
  const workItem = await fetchWorkItem(id);
  if (!workItem) {
    console.error(`Work item ${id} not found.`);
    process.exit(3);
  }
  const { criteria, raw } = extractAcceptanceCriteria(workItem);
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  const workItemType = workItem.fields ? workItem.fields['System.WorkItemType'] : 'Story';
  const filePath = resolve(outDir, `${workItemType}-${workItem.id}.md`);
  writeFileSync(filePath, buildMarkdown(workItem, criteria, raw), 'utf8');
  console.log(`Acceptance criteria extracted to ${filePath}`);
  if (criteria.length === 0) {
    console.warn('No explicit acceptance criteria found; consider adding them manually.');
  }
}

main().catch(err => {
  console.error('Unexpected failure pulling acceptance criteria:', err.message || err);
  process.exit(4);
});
