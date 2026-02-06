#!/usr/bin/env pwsh

<#
.SYNOPSIS
Complete workflow for Story 190619 - Generate and Upload Test Cases

.DESCRIPTION
This script generates test cases in proper format and uploads them to Azure DevOps
using MCP tools through Copilot Chat integration

.PARAMETER TestPlanId  
The target test plan ID

.PARAMETER SuiteId
The target test suite ID

.EXAMPLE
.\complete-190619-workflow.ps1 -TestPlanId 178798 -SuiteId 186925
#>

param(
    [Parameter(Mandatory=$false)]
    [int]$TestPlanId,
    
    [Parameter(Mandatory=$false)]
    [int]$SuiteId,
    
    [string]$Project = "Cadency"
)

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
if (-not $Project) { $Project = $ado.Project }
if (-not $TestPlanId) { $TestPlanId = [int]$ado.TestPlanId }
if (-not $SuiteId) { $SuiteId = [int]$ado.SuiteId }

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
    
    Write-Host "[$timestamp] $prefix $Message" -ForegroundColor $(switch ($Level) {
        "Info" { "Cyan" }
        "Success" { "Green" }
        "Warning" { "Yellow" }
        "Error" { "Red" }
        "Progress" { "Magenta" }
    })
}

function Show-MCPUploadCommands {
    Write-Log "📋 MCP Upload Commands for Story 190619:" -Level Success
    Write-Log "Copy and execute these commands in Copilot Chat:" -Level Info
    Write-Host ""
    
    $testCases = @(
        @{
            Title = "190619 - Primary Functionality Verification"
            Steps = "1. Navigate to the application and access the feature described in Story 190619|Application loads successfully and feature is accessible`n2. Execute the primary functionality as described in the user story|Primary functionality works as expected according to acceptance criteria`n3. Verify all acceptance criteria are met|All acceptance criteria are satisfied and validated`n4. Confirm the expected outcome matches the story requirements|Expected outcome is achieved and matches story requirements"
            Priority = 2
        },
        @{
            Title = "190619 - Boundary Conditions Test"
            Steps = "1. Test with minimum valid input values|System handles minimum input correctly without errors`n2. Test with maximum valid input values|System handles maximum input correctly without performance issues`n3. Test with invalid or empty input values|System provides appropriate error messages and validation`n4. Verify boundary condition handling meets requirements|All boundary conditions are handled properly as per specifications"
            Priority = 2
        },
        @{
            Title = "190619 - Integration Test"
            Steps = "1. Verify integration with existing system components|New functionality integrates seamlessly with existing features`n2. Test data consistency across integrated systems|Data remains consistent and accurate across all integrated systems`n3. Validate backward compatibility with existing functionality|Existing functionality continues to work without disruption`n4. Confirm end-to-end workflow operates correctly|Complete workflow functions properly from start to finish"
            Priority = 2
        },
        @{
            Title = "190619 - User Experience Test"
            Steps = "1. Navigate through the user interface workflow|Navigation is intuitive and user-friendly`n2. Verify UI elements, labels, and messaging are clear|All UI elements are properly labeled and messages are clear`n3. Test responsive design and accessibility features|Interface is responsive and meets accessibility standards`n4. Validate overall user experience meets design requirements|User experience is optimal and meets all design specifications"
            Priority = 2
        },
        @{
            Title = "190619 - Error Handling Test"
            Steps = "1. Simulate various error conditions and exceptions|System handles errors gracefully without crashing`n2. Verify error messages are clear and actionable|Error messages provide clear guidance to users`n3. Test system recovery mechanisms|System can recover from error states appropriately`n4. Validate logging and error reporting functionality|Errors are properly logged and reported for troubleshooting"
            Priority = 2
        },
        @{
            Title = "190619 - Security Test"
            Steps = "1. Test access controls and authorization|Only authorized users can access the functionality`n2. Verify input validation and sanitization|All inputs are properly validated and sanitized`n3. Test for potential security vulnerabilities|No security vulnerabilities are identified`n4. Confirm data protection and privacy compliance|Data is protected and privacy requirements are met"
            Priority = 1
        }
    )
    
    foreach ($testCase in $testCases) {
        Write-Host "mcp_ado_testplan_create_test_case:" -ForegroundColor Yellow
        Write-Host "  project: `"$Project`"" -ForegroundColor Gray
        Write-Host "  title: `"$($testCase.Title)`"" -ForegroundColor Gray
        Write-Host "  priority: $($testCase.Priority)" -ForegroundColor Gray
        Write-Host "  steps: |" -ForegroundColor Gray
        Write-Host "    $($testCase.Steps)" -ForegroundColor Gray
        Write-Host ""
        Write-Host "---" -ForegroundColor DarkGray
        Write-Host ""
    }
    
    Write-Log "After creating all test cases, add them to the test suite:" -Level Info
    Write-Host ""
    Write-Host "mcp_ado_testplan_add_test_cases_to_suite:" -ForegroundColor Yellow
    Write-Host "  project: `"$Project`"" -ForegroundColor Gray
    Write-Host "  planId: $TestPlanId" -ForegroundColor Gray
    Write-Host "  suiteId: $SuiteId" -ForegroundColor Gray
    Write-Host "  testCaseIds: [list of created test case IDs]" -ForegroundColor Gray
    Write-Host ""
}

function Main {
    Write-Log "🚀 Starting Complete Workflow for Story 190619" -Level Success
    Write-Log "=" * 60 -Level Info
    
    Write-Log "Target Configuration:" -Level Info
    Write-Log "  Project: $Project" -Level Info
    Write-Log "  Test Plan ID: $TestPlanId" -Level Info
    Write-Log "  Test Suite ID: $SuiteId" -Level Info
    Write-Log "  Story ID: 190619" -Level Info
    
    Write-Log "" -Level Info
    Write-Log "Step 1: Generate test cases in proper format..." -Level Progress
    
    try {
        $result = & node -r ts-node/register generate-proper-testcases-190619.ts
        if ($LASTEXITCODE -eq 0) {
            Write-Log "✅ Test cases generated successfully!" -Level Success
        } else {
            Write-Log "⚠️ Test case generation had issues but may have partial results" -Level Warning
        }
    }
    catch {
        Write-Log "❌ Test case generation failed: $($_.Exception.Message)" -Level Error
    }
    
    Write-Log "" -Level Info
    Write-Log "Step 2: Display generated files..." -Level Progress
    
    $outputDir = ".\generated-testcases\Story-190619"
    $excelFile = "$outputDir\TestCases_Story_190619_Proper_Format.xlsx"
    $jsonFile = "$outputDir\TestCases_Story_190619_Proper_Format.json"
    
    if (Test-Path $excelFile) {
        Write-Log "📊 Excel file: $excelFile" -Level Success
        $fileSize = [math]::Round((Get-Item $excelFile).Length / 1KB, 2)
        Write-Log "   Size: $fileSize KB" -Level Info
    }
    
    if (Test-Path $jsonFile) {
        Write-Log "📄 JSON file: $jsonFile" -Level Success
    }
    
    Write-Log "" -Level Info
    Write-Log "Step 3: Open Excel file for review..." -Level Progress
    
    if (Test-Path $excelFile) {
        try {
            Start-Process $excelFile
            Write-Log "✅ Excel file opened for review" -Level Success
        }
        catch {
            Write-Log "⚠️ Could not open Excel automatically. Please open: $excelFile" -Level Warning
        }
    }
    
    Write-Log "" -Level Info
    Write-Log "Step 4: Generate MCP upload commands..." -Level Progress
    Show-MCPUploadCommands
    
    Write-Log "=" * 60 -Level Info
    Write-Log "🎉 Story 190619 Workflow Completed!" -Level Success
    Write-Log "" -Level Info
    Write-Log "Next Steps:" -Level Info
    Write-Log "1. Review the Excel file that opened" -Level Info
    Write-Log "2. Copy the MCP commands above and execute them in Copilot Chat" -Level Info
    Write-Log "3. Each command will create a test case in Azure DevOps" -Level Info
    Write-Log "4. Finally, add all created test cases to Test Plan $TestPlanId, Suite $SuiteId" -Level Info
}

# Execute main workflow
Main
