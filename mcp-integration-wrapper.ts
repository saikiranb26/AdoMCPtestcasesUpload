/**
 * MCP Integration Wrapper for Azure DevOps Operations
 * 
 * This module provides MCP-compatible functions that can be called 
 * both programmatically and via external MCP tool execution.
 * 
 * The functions generate MCP commands that should be executed in 
 * an environment where Azure DevOps MCP tools are available.
 */

import { StoryDetails, GeneratedTestCase, WorkflowParams } from './master-testcase-workflow';

// =============================================================================
// MCP COMMAND GENERATORS
// =============================================================================

export interface MCPCommands {
    fetchStory: string;
    createTestCases: string[];
    addToSuite: string[];
    validateUpload: string[];
}

export class MCPIntegrationWrapper {
    private organizationUrl: string;
    private project: string;

    constructor(organizationUrl: string = 'https://dev.azure.com/trintech-coe', project: string = 'trintech-coe') {
        this.organizationUrl = organizationUrl;
        this.project = project;
    }

    /**
     * Generate MCP command to fetch story details
     */
    generateFetchStoryCommand(storyId: string): string {
        return `mcp_ado_wit_get_work_item --project "${this.project}" --workItemId ${storyId}`;
    }

    /**
     * Generate MCP commands to create test cases
     */
    generateCreateTestCaseCommands(
        storyDetails: StoryDetails, 
        testCases: GeneratedTestCase[]
    ): string[] {
        return testCases.map((testCase, index) => {
            const mcpSteps = this.formatStepsForMCP(testCase.steps);
            
            return `mcp_ado_testplan_create_test_case ` +
                `--project "${this.project}" ` +
                `--title "${testCase.title.replace(/"/g, '\\"')}" ` +
                `--steps "${mcpSteps}" ` +
                `--priority ${testCase.priority} ` +
                `--testsWorkItemId ${storyDetails.id}`;
        });
    }

    /**
     * Generate MCP commands to add test cases to suite
     */
    generateAddToSuiteCommands(
        params: WorkflowParams,
        testCaseCount: number
    ): string[] {
        const commands: string[] = [];
        
        for (let i = 1; i <= testCaseCount; i++) {
            commands.push(
                `mcp_ado_testplan_add_test_cases_to_suite ` +
                `--project "${this.project}" ` +
                `--planId ${params.testPlanId} ` +
                `--suiteId ${params.suiteId} ` +
                `--testCaseIds "[TEST_CASE_ID_${i}]"`
            );
        }
        
        return commands;
    }

    /**
     * Generate validation commands to verify upload success
     */
    generateValidationCommands(params: WorkflowParams): string[] {
        return [
            `mcp_ado_testplan_list_test_cases --project "${this.project}" --planid ${params.testPlanId} --suiteid ${params.suiteId}`,
            `mcp_ado_wit_get_work_item --project "${this.project}" --workItemId ${params.storyId}`
        ];
    }

    /**
     * Generate complete MCP command set for the workflow
     */
    generateCompleteCommandSet(
        storyDetails: StoryDetails,
        testCases: GeneratedTestCase[],
        params: WorkflowParams
    ): MCPCommands {
        return {
            fetchStory: this.generateFetchStoryCommand(storyDetails.id),
            createTestCases: this.generateCreateTestCaseCommands(storyDetails, testCases),
            addToSuite: this.generateAddToSuiteCommands(params, testCases.length),
            validateUpload: this.generateValidationCommands(params)
        };
    }

    /**
     * Format test case steps for MCP command line usage
     */
    private formatStepsForMCP(steps: string): string {
        return steps
            .split('\n')
            .map(step => {
                // Remove step numbering and escape quotes
                return step.replace(/^\d+\.\s*/, '').replace(/"/g, '\\"');
            })
            .join('\\n');
    }

    /**
     * Generate PowerShell script that executes MCP commands
     */
    generatePowerShellScript(
        storyDetails: StoryDetails,
        testCases: GeneratedTestCase[],
        params: WorkflowParams
    ): string {
        const commands = this.generateCompleteCommandSet(storyDetails, testCases, params);
        
        return `#!/usr/bin/env pwsh

<#
.SYNOPSIS
Automated MCP Upload Script for Story ${storyDetails.id}

.DESCRIPTION
This script executes MCP commands to upload test cases to Azure DevOps.
Ensure MCP tools are properly configured before running.

.PARAMETER DryRun
If specified, only displays commands without executing them

.EXAMPLE
.\\mcp-upload-${storyDetails.id}.ps1
.\\mcp-upload-${storyDetails.id}.ps1 -DryRun
#>

param(
    [switch]$DryRun
)

# Configuration
$StoryId = "${storyDetails.id}"
$TestPlanId = "${params.testPlanId}" 
$SuiteId = "${params.suiteId}"
$TestCaseCount = ${testCases.length}

Write-Host "🚀 MCP Upload Script for Story $StoryId" -ForegroundColor Green
Write-Host "📋 Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan
Write-Host "📊 Test Cases to Upload: $TestCaseCount" -ForegroundColor Yellow

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - Commands will be displayed only" -ForegroundColor Magenta
}

# Ensure MCP environment is set
if (-not $env:ADO_MCP_AUTH_TOKEN) {
    Write-Error "❌ ADO_MCP_AUTH_TOKEN environment variable not set"
    Write-Host "Set it with: `$env:ADO_MCP_AUTH_TOKEN = 'your-pat-token'" -ForegroundColor Yellow
    exit 1
}

if (-not $env:ADO_MCP_ORG_URL) {
    Write-Host "🔧 Setting default organization URL..." -ForegroundColor Yellow
    $env:ADO_MCP_ORG_URL = "${this.organizationUrl}"
}

Write-Host "\\n📤 Starting upload process..." -ForegroundColor Green

# Array to store created test case IDs
$CreatedTestCaseIds = @()

# Create test cases
Write-Host "\\n1️⃣ Creating test cases..." -ForegroundColor Cyan
${commands.createTestCases.map((cmd, index) => `
Write-Host "   Creating test case ${index + 1}/${testCases.length}..." -ForegroundColor White
if ($DryRun) {
    Write-Host "   Command: ${cmd}" -ForegroundColor Gray
} else {
    try {
        # Execute MCP command and capture test case ID
        $result = ${cmd}
        if ($result -and $result.id) {
            $CreatedTestCaseIds += $result.id
            Write-Host "   ✅ Test case created with ID: $($result.id)" -ForegroundColor Green
        } else {
            Write-Host "   ⚠️  Test case created but ID not captured" -ForegroundColor Yellow
        }
    } catch {
        Write-Error "   ❌ Failed to create test case: $($_.Exception.Message)"
    }
}`).join('')}

Write-Host "\\n2️⃣ Adding test cases to suite..." -ForegroundColor Cyan
if ($CreatedTestCaseIds.Count -gt 0) {
    for ($i = 0; $i -lt $CreatedTestCaseIds.Count; $i++) {
        $testCaseId = $CreatedTestCaseIds[$i]
        $addCommand = "mcp_ado_testplan_add_test_cases_to_suite --project \\"${this.project}\\" --planId ${params.testPlanId} --suiteId ${params.suiteId} --testCaseIds \\"$testCaseId\\""
        
        Write-Host "   Adding test case $($i + 1)/$($CreatedTestCaseIds.Count) to suite..." -ForegroundColor White
        
        if ($DryRun) {
            Write-Host "   Command: $addCommand" -ForegroundColor Gray
        } else {
            try {
                Invoke-Expression $addCommand
                Write-Host "   ✅ Test case $testCaseId added to suite" -ForegroundColor Green
            } catch {
                Write-Error "   ❌ Failed to add test case $testCaseId to suite: $($_.Exception.Message)"
            }
        }
    }
} else {
    Write-Host "   ⚠️  No test case IDs captured - manual suite addition may be required" -ForegroundColor Yellow
}

Write-Host "\\n3️⃣ Validating upload..." -ForegroundColor Cyan
${commands.validateUpload.map(cmd => `
if ($DryRun) {
    Write-Host "   Validation: ${cmd}" -ForegroundColor Gray
} else {
    try {
        ${cmd}
    } catch {
        Write-Warning "   Validation command failed: $($_.Exception.Message)"
    }
}`).join('')}

Write-Host "\\n🎉 Upload process completed!" -ForegroundColor Green
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Navigate to Azure DevOps Test Plan ${params.testPlanId}" -ForegroundColor White
Write-Host "   2. Open Suite ${params.suiteId}" -ForegroundColor White  
Write-Host "   3. Verify all $TestCaseCount test cases are present" -ForegroundColor White
Write-Host "   4. Check test case linkage to Story $StoryId" -ForegroundColor White

if ($CreatedTestCaseIds.Count -gt 0) {
    Write-Host "\\n📝 Created Test Case IDs:" -ForegroundColor Cyan
    $CreatedTestCaseIds | ForEach-Object { Write-Host "   - $_" -ForegroundColor White }
}
`;
    }

    /**
     * Generate batch file for cross-platform execution
     */
    generateBatchScript(
        storyDetails: StoryDetails,
        testCases: GeneratedTestCase[],
        params: WorkflowParams
    ): string {
        const commands = this.generateCompleteCommandSet(storyDetails, testCases, params);
        
        return `@echo off
REM Automated MCP Upload Script for Story ${storyDetails.id}
REM This batch file executes MCP commands to upload test cases

echo 🚀 MCP Upload Script for Story ${storyDetails.id}
echo 📋 Target: Test Plan ${params.testPlanId}, Suite ${params.suiteId}
echo 📊 Test Cases to Upload: ${testCases.length}

REM Check environment variables
if not defined ADO_MCP_AUTH_TOKEN (
    echo ❌ ADO_MCP_AUTH_TOKEN environment variable not set
    echo Set it with: set ADO_MCP_AUTH_TOKEN=your-pat-token
    pause
    exit /b 1
)

if not defined ADO_MCP_ORG_URL (
    echo 🔧 Setting default organization URL...
    set ADO_MCP_ORG_URL=${this.organizationUrl}
)

echo.
echo 📤 Starting upload process...

REM Create test cases
echo.
echo 1️⃣ Creating test cases...
${commands.createTestCases.map((cmd, index) => `
echo    Creating test case ${index + 1}/${testCases.length}...
${cmd}
if errorlevel 1 (
    echo    ❌ Failed to create test case ${index + 1}
) else (
    echo    ✅ Test case ${index + 1} created successfully
)`).join('')}

echo.
echo 2️⃣ Adding test cases to suite...
REM Note: Manual ID capture needed for batch files
${commands.addToSuite.map((cmd, index) => `
echo    Adding test case ${index + 1} to suite... 
REM ${cmd.replace(/\[TEST_CASE_ID_\d+\]/, '[REPLACE_WITH_ACTUAL_ID]')}
echo    ⚠️  Manual ID replacement required`).join('')}

echo.
echo 🎉 Upload process completed!
echo 📋 Next Steps:
echo    1. Navigate to Azure DevOps Test Plan ${params.testPlanId}
echo    2. Open Suite ${params.suiteId}  
echo    3. Verify all ${testCases.length} test cases are present
echo    4. Check test case linkage to Story ${storyDetails.id}

pause
`;
    }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Parse MCP tool output to extract work item details
 */
export function parseMCPWorkItemResponse(mcpOutput: string): Partial<StoryDetails> {
    try {
        // Assuming MCP returns JSON format
        const parsed = JSON.parse(mcpOutput);
        
        return {
            id: parsed.id?.toString(),
            title: parsed.fields?.['System.Title'],
            description: parsed.fields?.['System.Description'] || '',
            acceptanceCriteria: parseAcceptanceCriteria(parsed.fields?.['Microsoft.VSTS.Common.AcceptanceCriteria'] || ''),
            assignedTo: parsed.fields?.['System.AssignedTo']?.displayName || 'Development Team',
            state: parsed.fields?.['System.State'],
            areaPath: parsed.fields?.['System.AreaPath'],
            iterationPath: parsed.fields?.['System.IterationPath'],
            workItemType: parsed.fields?.['System.WorkItemType'],
            tags: parsed.fields?.['System.Tags']?.split(';').map((tag: string) => tag.trim()) || []
        };
    } catch (error) {
        console.warn('Failed to parse MCP work item response:', error);
        return {};
    }
}

/**
 * Extract acceptance criteria from work item description/field
 */
function parseAcceptanceCriteria(text: string): string[] {
    if (!text) return [];
    
    // Common patterns for acceptance criteria
    const patterns = [
        /acceptance criteria:?\s*(.+?)(?=\n\n|\n[A-Z]|$)/is,
        /given.*when.*then/gi,
        /as a.*i want.*so that/gi,
        /scenario:?(.+?)(?=\nscenario|$)/gis
    ];
    
    const criteria: string[] = [];
    
    patterns.forEach(pattern => {
        const matches = text.match(pattern);
        if (matches) {
            matches.forEach(match => {
                const cleaned = match.replace(/^(acceptance criteria:?|scenario:?)/i, '').trim();
                if (cleaned && !criteria.includes(cleaned)) {
                    criteria.push(cleaned);
                }
            });
        }
    });
    
    // If no structured criteria found, split by common delimiters
    if (criteria.length === 0) {
        const lines = text.split(/\n+/).filter(line => line.trim().length > 0);
        return lines.slice(0, 5); // Max 5 criteria
    }
    
    return criteria;
}

/**
 * Validate MCP environment setup
 */
export function validateMCPEnvironment(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!process.env.ADO_MCP_AUTH_TOKEN) {
        errors.push('ADO_MCP_AUTH_TOKEN environment variable not set');
    }
    
    if (!process.env.ADO_MCP_ORG_URL) {
        errors.push('ADO_MCP_ORG_URL environment variable not set');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

export { MCPIntegrationWrapper };