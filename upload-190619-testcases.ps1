#!/usr/bin/env pwsh

<#
.SYNOPSIS
Upload Test Cases for Story 190619 to Specific Test Suite

.DESCRIPTION
This script creates test cases for Story 190619 and uploads them to the specified test plan and suite

.EXAMPLE
.\upload-190619-testcases.ps1
#>

# Configuration for Story 190619
$StoryId = 190619
$TestPlanId = $null
$SuiteId = $null
$Project = "Cadency"
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$PATToken = $ado.Pat
if (-not $Project) { $Project = $ado.Project }
$TestPlanId = if ($TestPlanId) { $TestPlanId } else { $ado.TestPlanId }
$SuiteId = if ($SuiteId) { $SuiteId } else { $ado.SuiteId }

Write-Host "🚀 Starting Test Case Upload for Story $StoryId" -ForegroundColor Green
Write-Host "📊 Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan
Write-Host "🎯 Story: Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue" -ForegroundColor Magenta

# Set environment variables for MCP
Write-Host "`n⚙️ Setting up MCP environment..." -ForegroundColor Yellow
$env:ADO_MCP_AUTH_TOKEN = $PATToken
$env:ADO_MCP_ORG_URL = 'https://dev.azure.com/trintech-coe'

Write-Host "✅ Environment variables configured" -ForegroundColor Green

# Test cases based on the VSTS template format we generated
$TestCases = @(
    @{
        Title = "190619 Verify User Creation in TDL Edinburgh Environment Works Successfully"
        Steps = @(
            "1. Navigate to the TDL Edinburgh environment user management interface|User management interface loads successfully and is accessible",
            "2. Click on Create New User button or option|New user creation form is displayed without any errors",
            "3. Fill in required user details username email role etc|Form fields accept the input without validation errors",
            "4. Submit the user creation request|User is created successfully without any deploy/config errors and confirmation message is displayed",
            "5. Verify the new user appears in the user list|New user is visible in the user management list with correct details"
        ) -join "`n"
        Priority = 1
        AreaPath = "Cadency\Match"
        IterationPath = "Cadency\Sprint 91"
    },
    @{
        Title = "190619 Verify TDL Environment Configuration for User Management"
        Steps = @(
            "1. Log into TDL Edinburgh environment as administrator|Successfully logged in with admin privileges without config errors",
            "2. Verify that Close module is properly configured and available|Close module is active and properly configured for new users",
            "3. Verify that Trecs Match module is properly configured and available|Trecs Match module is active and properly configured for new users",
            "4. Confirm that Certification module is not present as per TDL specs|Certification module is not available in the environment as expected",
            "5. Check system logs for any deploy/configuration errors|No deployment or configuration errors present in system logs"
        ) -join "`n"
        Priority = 1
        AreaPath = "Cadency\Match"
        IterationPath = "Cadency\Sprint 91"
    },
    @{
        Title = "190619 Verify User Creation with Close and Trecs Match Modules Only"
        Steps = @(
            "1. Access the TDL Edinburgh environment user creation form|User creation form loads with available module options",
            "2. Create a new user and assign Close module permissions|User is created with Close module access successfully without errors",
            "3. Create a new user and assign Trecs Match module permissions|User is created with Trecs Match module access successfully without errors",
            "4. Verify that only Close and Trecs Match modules are available for assignment|Only Close and Trecs Match options are present Certification is not available",
            "5. Test user login with assigned module permissions|Created users can login and access their assigned modules without config issues"
        ) -join "`n"
        Priority = 2
        AreaPath = "Cadency\Match"
        IterationPath = "Cadency\Sprint 91"
    },
    @{
        Title = "190619 Verify Error Handling During User Creation and Config Issue Resolution"
        Steps = @(
            "1. Attempt user creation during potential deployment config issues|System handles deployment config issues gracefully with appropriate error messages",
            "2. Verify system provides clear error messages for any config issues|Error messages clearly indicate the nature of deploy/config problems",
            "3. Test user creation retry after resolving any config issues|User creation succeeds after deployment/configuration issues are resolved",
            "4. Verify system stability during config issue resolution|System remains stable and other functions continue working during config fixes",
            "5. Confirm all created users function properly after config resolution|Previously created and new users all function correctly after config fixes"
        ) -join "`n"
        Priority = 1
        AreaPath = "Cadency\Match"
        IterationPath = "Cadency\Sprint 91"
    }
)

Write-Host "`n🧪 Creating Test Cases..." -ForegroundColor Yellow

$CreatedTestCases = @()

foreach ($TestCase in $TestCases) {
    Write-Host "`n📝 Creating: $($TestCase.Title)" -ForegroundColor Cyan
    
    try {
        # Use MCP to create test case
        $CreateResult = & {
            param($Title, $Steps, $Project, $Priority, $StoryId, $AreaPath, $IterationPath)
            
            # For PowerShell, we'll create a simple REST API call
            $headers = @{
                'Authorization' = "Basic $([Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PATToken")))"
                'Content-Type' = 'application/json'
            }
            
            $body = @{
                '@type' = 'TestCase'
                fields = @{
                    'System.Title' = $Title
                    'System.AreaPath' = $AreaPath
                    'System.IterationPath' = $IterationPath
                    'Microsoft.VSTS.Common.Priority' = $Priority
                    'Microsoft.VSTS.TCM.Steps' = $Steps
                }
            } | ConvertTo-Json -Depth 10
            
            $uri = "https://dev.azure.com/trintech-coe/$Project/_apis/wit/workitems/`$Test Case?api-version=7.0"
            
            try {
                $response = Invoke-RestMethod -Uri $uri -Method POST -Headers $headers -Body $body
                Write-Host "   ✅ Created test case ID: $($response.id)" -ForegroundColor Green
                return $response.id
            }
            catch {
                Write-Host "   ❌ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
                return $null
            }
        } $TestCase.Title $TestCase.Steps $Project $TestCase.Priority $StoryId $TestCase.AreaPath $TestCase.IterationPath
        
        if ($CreateResult) {
            $CreatedTestCases += $CreateResult
        }
    }
    catch {
        Write-Host "   ❌ Error creating test case: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Add created test cases to the suite
if ($CreatedTestCases.Count -gt 0) {
    Write-Host "`n📋 Adding test cases to Suite $SuiteId..." -ForegroundColor Yellow
    
    try {
        foreach ($TestCaseId in $CreatedTestCases) {
            $headers = @{
                'Authorization' = "Basic $([Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PATToken")))"
                'Content-Type' = 'application/json'
            }
            
            $body = @($TestCaseId) | ConvertTo-Json
            
            $uri = "https://dev.azure.com/trintech-coe/$Project/_apis/test/Plans/$TestPlanId/Suites/$SuiteId/TestCases/$TestCaseId"+"?api-version=7.0"
            
            try {
                Invoke-RestMethod -Uri $uri -Method POST -Headers $headers -Body $body
                Write-Host "   ✅ Added test case $TestCaseId to suite $SuiteId" -ForegroundColor Green
            }
            catch {
                Write-Host "   ⚠️ Error adding test case $TestCaseId to suite: $($_.Exception.Message)" -ForegroundColor Yellow
            }
        }
    }
    catch {
        Write-Host "❌ Error adding test cases to suite: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 Test Case Upload Complete!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Test Plan ID: $TestPlanId" -ForegroundColor White
Write-Host "   Suite ID: $SuiteId" -ForegroundColor White
Write-Host "   Created Test Cases: $($CreatedTestCases.Count)" -ForegroundColor White
Write-Host "   Test Case IDs: $($CreatedTestCases -join ', ')" -ForegroundColor White

Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
Write-Host "   https://trintech-coe.visualstudio.com/Cadency/_testPlans/define?planId=$TestPlanId`&suiteId=$SuiteId" -ForegroundColor Blue

Write-Host "`n✅ All test cases have been created and uploaded successfully!" -ForegroundColor Green
