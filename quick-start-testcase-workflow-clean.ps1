param(
    # Parameters for the Azure DevOps workflow
    [Parameter(Mandatory=$true, HelpMessage="Azure DevOps User Story ID")]
    [string]$StoryId,
    
    [Parameter(Mandatory=$true, HelpMessage="Target Test Plan ID")]
    [string]$TestPlanId,
    
    [Parameter(Mandatory=$true, HelpMessage="Target Test Suite ID")]
    [string]$SuiteId,
    
    [switch]$DryRun,
    [switch]$Help
)

# Show help and exit if requested
if ($Help) {
    Write-Host "Automated Test Case Generation Workflow" -ForegroundColor Green
    Write-Host "Usage: .\quick-start-testcase-workflow.ps1 -StoryId <ID> -TestPlanId <ID> -SuiteId <ID>" -ForegroundColor White
    Write-Host ""
    Write-Host "Parameters:" -ForegroundColor Yellow
    Write-Host "  -StoryId     Azure DevOps User Story ID" -ForegroundColor White
    Write-Host "  -TestPlanId  Target Test Plan ID" -ForegroundColor White
    Write-Host "  -SuiteId     Target Test Suite ID" -ForegroundColor White
    Write-Host "  -DryRun      Run without executing MCP commands" -ForegroundColor White
    Write-Host "  -Help        Show this help message" -ForegroundColor White
    exit 0
}

# Display header
Write-Host ""
Write-Host "===============================================" -ForegroundColor Green
Write-Host "WORKFLOW: Automated Test Case Generation Workflow" -ForegroundColor Green  
Write-Host "===============================================" -ForegroundColor Green
Write-Host "STORY: Story ID: $StoryId" -ForegroundColor Cyan
Write-Host "PLAN: Test Plan: $TestPlanId" -ForegroundColor Cyan  
Write-Host "SUITE: Suite ID: $SuiteId" -ForegroundColor Cyan
Write-Host ""

if ($DryRun) {
    Write-Host "DRY-RUN: DRY RUN MODE - No MCP commands will be executed" -ForegroundColor Magenta
    Write-Host ""
}

# Define paths
$WorkflowScript = ".\master-testcase-workflow.ts"

function Test-Prerequisites {
    Write-Host "CHECK: Checking prerequisites..." -ForegroundColor Yellow
    
    $issues = @()
    
    # Check Node.js
    try {
        $nodeVersion = node --version 2>$null
        if ($nodeVersion) {
            Write-Host "   OK: Node.js: $nodeVersion" -ForegroundColor Green
        } else {
            $issues += "Node.js is not installed or not in PATH"
        }
    } catch {
        $issues += "Node.js is not installed or not in PATH"
    }
    
    # Check TypeScript
    try {
        $tsVersion = npx tsc --version 2>$null
        if ($tsVersion) {
            Write-Host "   OK: TypeScript: $tsVersion" -ForegroundColor Green
        } else {
            $issues += "TypeScript is not available"
        }
    } catch {
        $issues += "TypeScript is not available"
    }
    
    # Check workflow script
    if (Test-Path $WorkflowScript) {
        Write-Host "   OK: Workflow script: $WorkflowScript" -ForegroundColor Green
    } else {
        $issues += "Workflow script not found: $WorkflowScript"
    }
    
    # Check MCP environment variables (optional)
    if ($env:ADO_MCP_AUTH_TOKEN) {
        if ($env:ADO_MCP_AUTH_TOKEN.Length -gt 10) {
            Write-Host "   OK: MCP Auth Token: Configured" -ForegroundColor Green
        } else {
            $issues += "MCP Auth Token appears invalid (too short)"
        }
    } else {
        Write-Host "   WARNING: MCP Auth Token not set (MCP upload will not work)" -ForegroundColor Yellow
    }
    
    if ($env:ADO_MCP_ORG_URL) {
        Write-Host "   OK: MCP Org URL: $env:ADO_MCP_ORG_URL" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: MCP Org URL not set (MCP upload will not work)" -ForegroundColor Yellow
    }
    
    return $issues
}

function Install-Dependencies {
    Write-Host "INSTALL: Installing dependencies..." -ForegroundColor Yellow
    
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
        Write-Host "   OK: Dependencies installed successfully" -ForegroundColor Green
    } catch {
        Write-Error "   ERROR: Failed to install dependencies: $_"
        throw $_
    }
}

function Invoke-WorkflowScript {
    Write-Host "EXEC: Executing workflow script..." -ForegroundColor Yellow
    
    $env:WORKFLOW_STORY_ID = $StoryId
    $env:WORKFLOW_TESTPLAN_ID = $TestPlanId
    $env:WORKFLOW_SUITE_ID = $SuiteId
    
    if ($DryRun) {
        $env:WORKFLOW_DRY_RUN = "true"
    }
    
    try {
        npx ts-node $WorkflowScript
        Write-Host "   Workflow execution completed" -ForegroundColor Green
    } catch {
        Write-Error "ERROR: Workflow execution failed: $_"
        throw $_
    }
}

function Show-Results {
    param([string]$ProjectDir)
    
    Write-Host "RESULTS: Workflow Results" -ForegroundColor Green
    Write-Host "Project directory: $ProjectDir" -ForegroundColor Cyan
    
    if (Test-Path $ProjectDir) {
        Write-Host ""
        Write-Host "Generated files:" -ForegroundColor White
        
        $files = Get-ChildItem $ProjectDir -File
        foreach ($file in $files) {
            $icon = switch ($file.Extension) {
                ".xlsx" { "Excel" }
                ".json" { "JSON" }
                ".ps1"  { "Script" }
                ".md"   { "Doc" }
                default { "File" }
            }
            Write-Host "   ($icon) $($file.Name)" -ForegroundColor White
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
        Write-Host "ERROR: Prerequisites not met:" -ForegroundColor Red
        foreach ($issue in $issues) {
            Write-Host "   - $issue" -ForegroundColor Red
        }
        
        if (-not $DryRun) {
            $install = Read-Host "`nINSTALL: Install missing dependencies? (y/n)"
            if ($install -eq 'y' -or $install -eq 'yes') {
                Install-Dependencies
            } else {
                Write-Host "ERROR: Cannot continue without dependencies" -ForegroundColor Red
                exit 1
            }
        }
    }
    
    Write-Host ""
    
    # Execute workflow
    Invoke-WorkflowScript
    
    # Show results
    $projectDir = "generated-testcases\Story-$StoryId"
    Show-Results -ProjectDir $projectDir
    
    Write-Host ""
    Write-Host "SUCCESS: Automated workflow completed successfully!" -ForegroundColor Green
    
} catch {
    Write-Host ""
    Write-Error "FAILED: Workflow failed: $_"
    Write-Host ""
    Write-Host "HELP: Troubleshooting:" -ForegroundColor Yellow
    Write-Host "   - Ensure all prerequisites are installed" -ForegroundColor White
    Write-Host "   - Check MCP environment variables" -ForegroundColor White
    Write-Host "   - Verify Azure DevOps permissions" -ForegroundColor White
    Write-Host "   - Review error logs above" -ForegroundColor White
    exit 1
}