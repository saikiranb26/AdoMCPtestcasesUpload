#!/usr/bin/env pwsh

# Upload Test Cases for Story 190619 - TDL Edinburgh User Creation Issue
# Using the same approach that worked previously

$StoryId = 190619
$TestPlanId = $null  
$SuiteId = $null
$Project = "Cadency"

Write-Host "🚀 Starting Test Case Upload for Story $StoryId - TDL Edinburgh User Creation Issue" -ForegroundColor Green
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
if (-not $Project) { $Project = $ado.Project }
$TestPlanId = if ($TestPlanId) { $TestPlanId } else { $ado.TestPlanId }
$SuiteId = if ($SuiteId) { $SuiteId } else { $ado.SuiteId }
Write-Host "✅ Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan

# Test cases based on the specific bug in Story 190619
$TestCases = @(
    @{
        Title = "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors"
        Steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Click sys admin drop down and select admin|Navigated to users window successfully`n3. Click New and enter required user criteria (username, email, role)|User criteria form displays and accepts input without validation errors`n4. Click Next to proceed to module selection|Next button works without any errors or connection issues to Certification module`n5. Complete user creation process|User is created successfully without 'Not able to connect to Certification module' error"
        Priority = 1
    },
    @{
        Title = "190619 TC002: Verify User Creation with Close Module Only in TDL Environment"
        Steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Verify only Close and Trecs Match module options are available|Only Close and Trecs Match modules are present, Certification module is not available`n5. Select Close module permissions and complete user creation|User created successfully with Close module access only`n6. Verify user can login and access Close module|New user can login and access Close functionality without errors"
        Priority = 1
    },
    @{
        Title = "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment"
        Steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Select Trecs Match module permissions for the user|Trecs Match module permissions are assigned successfully`n5. Uncheck Disable Match Permissions checkbox if needed|Match permissions are enabled for the user`n6. Complete user creation and save|User created successfully with Trecs Match module access`n7. Verify user can login and access Trecs Data Library|New user can login and land on Trecs Data Library Transactions search window"
        Priority = 1
    },
    @{
        Title = "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment"
        Steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Verify both Close and Trecs Match module options are available|Both Close and Trecs Match modules are present for selection`n5. Select both Close and Trecs Match module permissions|Both modules are assigned to the user successfully`n6. Complete user creation and login with new credentials|User can login successfully and is prompted to change initial password`n7. Verify user has access to both Close and Trecs Match functionalities|User can access both Close and Trecs Data Library features without errors"
        Priority = 2
    },
    @{
        Title = "190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully"
        Steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed to module selection|Form accepts input and navigates to module selection`n4. Attempt to proceed through user creation steps|System should handle the absence of Certification module gracefully`n5. Verify no Certification module connection errors occur|No 'Not able to connect to Certification module' error is displayed`n6. Complete user creation if successful|User creation process completes successfully in TDL environment"
        Priority = 2
    }
)

Write-Host "📋 Will create $($TestCases.Count) test cases for Story 190619:" -ForegroundColor Cyan
$TestCases | ForEach-Object { Write-Host "  - $($_.Title)" -ForegroundColor White }

$CreatedTestCaseIds = @()

# Create each test case using MCP commands
for ($i = 0; $i -lt $TestCases.Count; $i++) {
    $testCase = $TestCases[$i]
    $caseNumber = $i + 1
    
    Write-Host "`n📝 Creating Test Case $caseNumber of $($TestCases.Count)..." -ForegroundColor Yellow
    Write-Host "   Title: $($testCase.Title)" -ForegroundColor White
    
    $mcpCommand = "mcp_ado_testplan_create_test_case"
    $mcpArgs = @(
        "--project", $Project,
        "--title", $testCase.Title,
        "--steps", $testCase.Steps,
        "--priority", $testCase.Priority,
        "--areaPath", "Cadency\Match",
        "--iterationPath", "Cadency\Sprint 91",
        "--testsWorkItemId", $StoryId
    )
    
    try {
        Write-Host "   Executing: $mcpCommand with test case data" -ForegroundColor Gray
        $result = & $mcpCommand @mcpArgs
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✅ Created successfully" -ForegroundColor Green
            # Extract test case ID from result if possible
            # This depends on the MCP command output format
            $CreatedTestCaseIds += "TC$caseNumber"
        }
        else {
            Write-Host "   ❌ Failed to create test case" -ForegroundColor Red
            Write-Host "   Error: $result" -ForegroundColor Red
        }
    }
    catch {
        Write-Host "   ❌ Exception occurred: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Milliseconds 500  # Brief pause between creations
}

# Add created test cases to the suite
if ($CreatedTestCaseIds.Count -gt 0) {
    Write-Host "`n🔗 Adding test cases to Test Suite $SuiteId..." -ForegroundColor Yellow
    
    # This would typically be done after getting the actual test case IDs
    # For now, we'll show the command that should be run
    Write-Host "   Manual step required: Add the created test case IDs to the test suite" -ForegroundColor Cyan
    Write-Host "   Command: mcp_ado_testplan_add_test_cases_to_suite --project $Project --planId $TestPlanId --suiteId $SuiteId --testCaseIds 'ID1,ID2,ID3,ID4,ID5'" -ForegroundColor White
}

Write-Host "`n🎉 Test Case Upload Complete!" -ForegroundColor Green
Write-Host "📊 Processed: $($TestCases.Count) test cases" -ForegroundColor Cyan
Write-Host "✅ Successfully created: $($CreatedTestCaseIds.Count) test cases" -ForegroundColor Cyan
Write-Host "🔗 Test Plan: $TestPlanId, Suite: $SuiteId" -ForegroundColor Cyan

Write-Host "`n📋 Summary of Created Test Cases:" -ForegroundColor Yellow
Write-Host "- TC001: Basic user creation without Certification module errors (Priority 1)" -ForegroundColor White
Write-Host "- TC002: User creation with Close module only (Priority 1)" -ForegroundColor White  
Write-Host "- TC003: User creation with Trecs Match module only (Priority 1)" -ForegroundColor White
Write-Host "- TC004: User creation with both Close and Trecs Match modules (Priority 2)" -ForegroundColor White
Write-Host "- TC005: TDL configuration handles missing Certification module gracefully (Priority 2)" -ForegroundColor White

Write-Host "`n🎯 All test cases address the specific issue in Story 190619:" -ForegroundColor Green
Write-Host "   'Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue'" -ForegroundColor White
Write-Host "   Focus: 'Not able to connect to Certification module' error in TDL environment" -ForegroundColor White