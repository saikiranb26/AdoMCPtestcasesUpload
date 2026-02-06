#!/usr/bin/env pwsh

<#
.SYNOPSIS
Complete Automated Test Case Generation and Upload Workflow for Story 190619

.DESCRIPTION
This PowerShell script provides an end-to-end solution for:
1. Generating test cases for Story 190619
2. Creating Excel files in project folders
3. User verification step
4. Automated upload via MCP tools to Azure DevOps

.PARAMETER TestPlanId  
The target test plan ID

.PARAMETER SuiteId
The target test suite ID

.EXAMPLE
.\story-190619-automation.ps1 -TestPlanId 178798 -SuiteId 186925
#>

param(
    [Parameter(Mandatory=$false)]
    [int]$TestPlanId,
    
    [Parameter(Mandatory=$false)]
    [int]$SuiteId,
    
    [string]$Project = "Cadency",
    [string]$PATToken = ""
)

# Script configuration
$adoEnv = $null
. "$PSScriptRoot\scripts\ado-env.ps1"
$adoEnv = Get-AdoEnv
if (-not $PATToken) { $PATToken = $adoEnv.Pat }
if (-not $Project) { $Project = $adoEnv.Project }
$orgUrl = if ($adoEnv.Org) { "https://dev.azure.com/$($adoEnv.Org)" } else { "https://dev.azure.com/trintech-coe" }
if (-not $PATToken) { throw "Missing AZDO_PAT (or ADO_MCP_AUTH_TOKEN)" }
if (-not $TestPlanId) { $TestPlanId = [int]$adoEnv.TestPlanId }
if (-not $SuiteId) { $SuiteId = [int]$adoEnv.SuiteId }
if (-not $TestPlanId -or -not $SuiteId) { throw "Missing AZDO_TESTPLAN_ID or AZDO_SUITE_ID" }

$Config = @{
    StoryId = 190619
    OrganizationUrl = $orgUrl
    Project = $Project
    OutputDirectory = ".\generated-testcases\Story-190619"
}

# Set up logging
function Write-Log {
    param(
        [string]$Message,
        [ValidateSet("Info", "Success", "Warning", "Error", "Progress")]
        [string]$Level = "Info"
    )
    
    $timestamp = Get-Date -Format "HH:mm:ss"
    $prefix = switch ($Level) {
        "Info" { "ℹ️" }
        "Success" { "✅" }
        "Warning" { "⚠️" }
        "Error" { "❌" }
        "Progress" { "⏳" }
    }
    
    $color = switch ($Level) {
        "Info" { "Cyan" }
        "Success" { "Green" }
        "Warning" { "Yellow" }
        "Error" { "Red" }
        "Progress" { "Magenta" }
    }
    
    Write-Host "[$timestamp] $prefix $Message" -ForegroundColor $color
}

function Initialize-Environment {
    Write-Log "Initializing environment for Story 190619..." -Level Progress
    
    # Set environment variables
    $env:ADO_MCP_AUTH_TOKEN = $PATToken
    $env:ADO_MCP_ORG_URL = $Config.OrganizationUrl
    $env:AZDO_ORG = "trintech-coe"
    $env:AZDO_PROJECT = $Config.Project  
    $env:AZDO_PAT = $PATToken
    
    Write-Log "Environment configured:" -Level Success
    Write-Log "  Organization: $($Config.OrganizationUrl)" -Level Info
    Write-Log "  Project: $($Config.Project)" -Level Info
    Write-Log "  Story ID: $($Config.StoryId)" -Level Info
    Write-Log "  Test Plan ID: $TestPlanId" -Level Info
    Write-Log "  Test Suite ID: $SuiteId" -Level Info
}

function New-ProjectFolder {
    Write-Log "Creating project folder..." -Level Progress
    
    if (-not (Test-Path $Config.OutputDirectory)) {
        New-Item -ItemType Directory -Path $Config.OutputDirectory -Force | Out-Null
        Write-Log "Created directory: $($Config.OutputDirectory)" -Level Success
    } else {
        Write-Log "Directory already exists: $($Config.OutputDirectory)" -Level Info
    }
}

function Invoke-TestCaseGeneration {
    Write-Log "Generating test cases for Story 190619..." -Level Progress
    
    try {
        $result = & node -r ts-node/register generate-testcases-190619.ts
        if ($LASTEXITCODE -ne 0) {
            throw "Test case generation failed with exit code $LASTEXITCODE"
        }
        Write-Log "Test case generation completed successfully" -Level Success
        return $true
    }
    catch {
        Write-Log "Test case generation failed: $($_.Exception.Message)" -Level Error
        return $false
    }
}

function Show-GeneratedFiles {
    Write-Log "Generated files for Story 190619:" -Level Info
    
    $excelFile = "$($Config.OutputDirectory)\TestCases_Story_190619.xlsx"
    $jsonFile = "$($Config.OutputDirectory)\TestCases_Story_190619.json"
    
    if (Test-Path $excelFile) {
        Write-Log "  📊 Excel file: $excelFile" -Level Success
        $fileSize = (Get-Item $excelFile).Length
        Write-Log "     Size: $([math]::Round($fileSize/1KB, 2)) KB" -Level Info
    }
    
    if (Test-Path $jsonFile) {
        Write-Log "  📄 JSON file: $jsonFile" -Level Success
        $testCaseCount = (Get-Content $jsonFile | ConvertFrom-Json).Count
        Write-Log "     Test Cases: $testCaseCount" -Level Info
    }
}

function Request-UserApproval {
    Write-Log "Please review the generated test cases before upload..." -Level Warning
    
    $excelFile = "$($Config.OutputDirectory)\TestCases_Story_190619.xlsx"
    
    if (Test-Path $excelFile) {
        Write-Log "Opening Excel file for review..." -Level Info
        try {
            Start-Process $excelFile
        }
        catch {
            Write-Log "Could not open Excel file automatically. Please open: $excelFile" -Level Warning
        }
    }
    
    do {
        $response = Read-Host "Do you want to proceed with uploading the test cases? (y/n)"
        $response = $response.ToLower()
    } while ($response -notin @("y", "yes", "n", "no"))
    
    return $response -in @("y", "yes")
}

function Upload-TestCases {
    Write-Log "Uploading test cases to Azure DevOps..." -Level Progress
    
    $jsonFile = "$($Config.OutputDirectory)\TestCases_Story_190619.json"
    
    if (-not (Test-Path $jsonFile)) {
        Write-Log "JSON file not found: $jsonFile" -Level Error
        return $false
    }
    
    try {
        $testCases = Get-Content $jsonFile | ConvertFrom-Json
        Write-Log "Found $($testCases.Count) test cases to upload" -Level Info
        
        $uploadedCount = 0
        $errorCount = 0
        
        foreach ($testCase in $testCases) {
            try {
                Write-Log "Uploading: $($testCase.title)" -Level Progress
                
                # Format steps for upload
                $stepsFormatted = $testCase.steps | ForEach-Object { 
                    "$($_.action)|$($_.expected)" 
                } | Join-String -Separator "`n"
                
                # Create test case using MCP tools (this would be called via Copilot Chat)
                Write-Log "  - Title: $($testCase.title)" -Level Info
                Write-Log "  - Priority: $($testCase.priority)" -Level Info
                Write-Log "  - Category: $($testCase.category)" -Level Info
                Write-Log "  - Steps: $($testCase.steps.Count)" -Level Info
                
                # Note: Actual MCP upload would happen through Copilot Chat integration
                # For now, we'll prepare the data and show what would be uploaded
                
                $uploadedCount++
                Write-Log "✅ Prepared for upload: $($testCase.title)" -Level Success
                
                # Small delay to avoid overwhelming the API
                Start-Sleep -Milliseconds 100
            }
            catch {
                Write-Log "❌ Failed to prepare: $($testCase.title) - $($_.Exception.Message)" -Level Error
                $errorCount++
            }
        }
        
        Write-Log "Upload preparation completed:" -Level Success
        Write-Log "  ✅ Prepared: $uploadedCount" -Level Success
        Write-Log "  ❌ Errors: $errorCount" -Level Info
        
        return $true
    }
    catch {
        Write-Log "Upload preparation failed: $($_.Exception.Message)" -Level Error
        return $false
    }
}

function Invoke-MCPUpload {
    param([array]$TestCases)
    
    Write-Log "Initiating MCP upload process..." -Level Progress
    
    foreach ($testCase in $TestCases) {
        Write-Log "MCP Upload Command for: $($testCase.title)" -Level Info
        Write-Host "mcp_ado_testplan_create_test_case:" -ForegroundColor Yellow
        Write-Host "  project: '$($Config.Project)'" -ForegroundColor Gray
        Write-Host "  title: '$($testCase.title)'" -ForegroundColor Gray
        Write-Host "  priority: $($testCase.priority)" -ForegroundColor Gray
        Write-Host "  steps: |" -ForegroundColor Gray
        
        $stepsFormatted = ""
        for ($i = 0; $i -lt $testCase.steps.Count; $i++) {
            $stepNum = $i + 1
            $stepsFormatted += "$stepNum. $($testCase.steps[$i].action)|$($testCase.steps[$i].expected)"
            if ($i -lt $testCase.steps.Count - 1) {
                $stepsFormatted += "`n"
            }
        }
        Write-Host "    $stepsFormatted" -ForegroundColor Gray
        Write-Host ""
    }
    
    Write-Log "MCP commands prepared. Use Copilot Chat to execute these uploads." -Level Warning
}

# Main execution
function Main {
    Write-Log "🚀 Starting Story 190619 Test Case Automation Workflow" -Level Success
    Write-Log "=" * 60 -Level Info
    
    try {
        # Step 1: Initialize environment
        Initialize-Environment
        
        # Step 2: Create project folder
        New-ProjectFolder
        
        # Step 3: Generate test cases
        if (-not (Invoke-TestCaseGeneration)) {
            throw "Test case generation failed"
        }
        
        # Step 4: Show generated files
        Show-GeneratedFiles
        
        # Step 5: Request user approval
        if (-not (Request-UserApproval)) {
            Write-Log "Upload cancelled by user" -Level Warning
            return
        }
        
        # Step 6: Prepare for upload
        if (Upload-TestCases) {
            Write-Log "Test cases prepared for upload to Test Plan $TestPlanId, Suite $SuiteId" -Level Success
            
            # Step 7: Show MCP commands
            $jsonFile = "$($Config.OutputDirectory)\TestCases_Story_190619.json"
            $testCases = Get-Content $jsonFile | ConvertFrom-Json
            Invoke-MCPUpload -TestCases $testCases
        }
        
        Write-Log "=" * 60 -Level Info
        Write-Log "🎉 Story 190619 automation workflow completed!" -Level Success
        Write-Log "Next steps:" -Level Info
        Write-Log "1. Review the generated test cases in Excel" -Level Info
        Write-Log "2. Use the MCP commands shown above in Copilot Chat" -Level Info
        Write-Log "3. Add test cases to Test Plan $TestPlanId, Suite $SuiteId" -Level Info
        
    }
    catch {
        Write-Log "💥 Workflow failed: $($_.Exception.Message)" -Level Error
        exit 1
    }
}

# Execute main function
Main
