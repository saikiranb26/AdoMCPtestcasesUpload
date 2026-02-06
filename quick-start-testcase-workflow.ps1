#!/usr/bin/env pwsh

<#
.SYNOPSIS
Quick Start Script for Automated Test Case Generation

.DESCRIPTION
This script provides a simple interface to execute the complete 
automated test case generation and upload workflow using MCP tools.

.PARAMETER StoryId
Azure DevOps User Story ID

.PARAMETER TestPlanId  
Target Test Plan ID

.PARAMETER SuiteId
Target Test Suite ID

.PARAMETER DryRun
If specified, generates files without executing MCP commands

.EXAMPLE
.\quick-start-testcase-workflow.ps1 -StoryId 182659 -TestPlanId 178798 -SuiteId 186925
.\quick-start-testcase-workflow.ps1 -StoryId 182659 -TestPlanId 178798 -SuiteId 186925 -DryRun
#>

param(
    [Parameter(Mandatory=$true, HelpMessage="Azure DevOps User Story ID")]
    [string]$StoryId,
    
    [Parameter(Mandatory=$true, HelpMessage="Target Test Plan ID")]
    [string]$TestPlanId,
    
    [Parameter(Mandatory=$true, HelpMessage="Target Test Suite ID")]
    [string]$SuiteId,
    
    [switch]$DryRun,
    [switch]$Help
)

# Display help if requested
if ($Help) {
    Get-Help $MyInvocation.MyCommand.Path -Full
    exit 0
}

# Configuration
$WorkflowScript = "master-testcase-workflow.ts"
$RequiredNode = "18.0.0"

# Header
Write-Host ""
Write-Host "(WORKFLOW) Automated Test Case Generation Workflow" -ForegroundColor Green  
Write-Host "═══════════════════════════════════════════" -ForegroundColor Green
Write-Host "(STORY) Story ID: $StoryId" -ForegroundColor Cyan
Write-Host "(PLAN) Test Plan: $TestPlanId" -ForegroundColor Cyan  
Write-Host "(SUITE) Suite ID: $SuiteId" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "(DRY-RUN) DRY RUN MODE - No MCP commands will be executed" -ForegroundColor Magenta
    Write-Host ""
}

# Function definitions
function Test-Prerequisites {
    Write-Host "(CHECK) Checking prerequisites..." -ForegroundColor Yellow
    
    $issues = @()
    
    # Check Node.js
    try {
        $nodeVersion = node --version 2>$null
        if ($nodeVersion) {
            Write-Host "   (OK) Node.js: $nodeVersion" -ForegroundColor Green
        } else {
            $issues += "Node.js not found"
        }
    } catch {
        $issues += "Node.js not installed or not in PATH"
    }
    
    # Check TypeScript
    try {
        $tsVersion = npx tsc --version 2>$null
        if ($tsVersion) {
            Write-Host "   (OK) TypeScript: $tsVersion" -ForegroundColor Green
        } else {
            $issues += "TypeScript not available"
        }
    } catch {
        $issues += "TypeScript not installed"
    }
    
    # Check workflow script
    if (Test-Path $WorkflowScript) {
        Write-Host "   (OK) Workflow script: $WorkflowScript" -ForegroundColor Green
    } else {
        $issues += "Workflow script not found: $WorkflowScript"
    }
    
    # Check MCP environment (only if not dry run)
    if (-not $DryRun) {
        if ($env:ADO_MCP_AUTH_TOKEN) {
            Write-Host "   (OK) MCP Auth Token: Configured" -ForegroundColor Green
        } else {
            $issues += "ADO_MCP_AUTH_TOKEN environment variable not set"
        }
        
        if ($env:ADO_MCP_ORG_URL) {
            Write-Host "   (OK) MCP Org URL: $env:ADO_MCP_ORG_URL" -ForegroundColor Green
        } else {
            Write-Host "   ⚠️  ADO_MCP_ORG_URL not set, using default" -ForegroundColor Yellow
            $env:ADO_MCP_ORG_URL = "https://dev.azure.com/trintech-coe"
        }
    }
    
    return $issues
}

function Install-Dependencies {
    Write-Host \"(INSTALL) Installing dependencies...\" -ForegroundColor Yellow
    
    if (-not (Test-Path "package.json")) {
        Write-Host "   Creating package.json..." -ForegroundColor Cyan
        @"
{
  "name": "automated-testcase-workflow",
  "version": "1.0.0", 
  "description": "Automated test case generation and upload for Azure DevOps",
  "main": "master-testcase-workflow.ts",
  "scripts": {
    "build": "tsc",
    "start": "node dist/master-testcase-workflow.js",
    "dev": "ts-node master-testcase-workflow.ts"
  },
  "dependencies": {
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "ts-node": "^10.9.0"
  }
}
"@ | Out-File -FilePath "package.json" -Encoding UTF8
    }
    
    try {
        npm install
        Write-Host "   (OK) Dependencies installed successfully" -ForegroundColor Green
    } catch {
        Write-Error "   (ERROR) Failed to install dependencies: $_"
        exit 1
    }
}

function Invoke-WorkflowScript {
    Write-Host "(EXEC) Executing workflow script..." -ForegroundColor Yellow
    
    try {
        # Compile TypeScript if needed
        if (-not (Test-Path "dist")) {
            Write-Host "   Compiling TypeScript..." -ForegroundColor Cyan
            npx tsc $WorkflowScript --target es2020 --module commonjs --outDir dist --esModuleInterop --skipLibCheck
        }
        
        # Execute the workflow
        $command = "npx ts-node $WorkflowScript $StoryId $TestPlanId $SuiteId"
        Write-Host "   Command: $command" -ForegroundColor Gray
        
        Invoke-Expression $command
        
    } catch {
        Write-Error "(ERROR) Workflow execution failed: $_"
        exit 1
    }
}

function Show-Results {
    param([string]$ProjectDir)
    
    Write-Host ""
    Write-Host "(RESULTS) Workflow Results" -ForegroundColor Green
    Write-Host "══════════════════" -ForegroundColor Green
    
    if (Test-Path $ProjectDir) {
        Write-Host "📂 Project folder: $ProjectDir" -ForegroundColor Cyan
        
        $files = Get-ChildItem $ProjectDir -File
        foreach ($file in $files) {
            $icon = switch ($file.Extension) {
                ".xlsx" { "(Excel)" }
                ".json" { "(JSON)" }
                ".ps1"  { "(Script)" }
                ".md"   { "(Doc)" }
                default { "(File)" }
            }
            Write-Host "   $icon $($file.Name)" -ForegroundColor White
        }
        
        Write-Host ""
        Write-Host "NEXT STEPS:" -ForegroundColor Yellow
        Write-Host "   1. Review generated Excel file for accuracy" -ForegroundColor White
        Write-Host "   2. Execute MCP upload script if satisfied" -ForegroundColor White
        Write-Host "   3. Verify test cases in Azure DevOps" -ForegroundColor White
        
    } else {
        Write-Warning "Project directory not found. Workflow may have failed."
    }
}

# Main execution
try {
    # Check prerequisites
    $issues = Test-Prerequisites
    
    if ($issues.Count -gt 0) {
        Write-Host ""
        Write-Host "(ERROR) Prerequisites not met:" -ForegroundColor Red
        foreach ($issue in $issues) {
            Write-Host "   - $issue" -ForegroundColor Red
        }
        
        if (-not $DryRun) {
            $install = Read-Host \"`n(INSTALL) Install missing dependencies? (y/n)\"
            if ($install -eq 'y' -or $install -eq 'yes') {
                Install-Dependencies
            } else {
                Write-Host "(ERROR) Cannot continue without dependencies" -ForegroundColor Red
                exit 1
            }
        }
    }
    
    Write-Host ""
    
    # Execute workflow
    Invoke-WorkflowScript
    
    # Show results
    $projectDir = "generated-testcases\\Story-$StoryId"
    Show-Results -ProjectDir $projectDir
    
    Write-Host ""
    Write-Host "(SUCCESS) Automated workflow completed successfully!" -ForegroundColor Green
    
} catch {
    Write-Host ""
    Write-Error "(FAILED) Workflow failed: $_"
    Write-Host ""
    Write-Host "(HELP) Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   - Ensure all prerequisites are installed" -ForegroundColor White
    Write-Host "   - Check MCP environment variables" -ForegroundColor White
    Write-Host "   - Verify Azure DevOps permissions" -ForegroundColor White
    Write-Host "   - Review error logs above" -ForegroundColor White
    exit 1
}