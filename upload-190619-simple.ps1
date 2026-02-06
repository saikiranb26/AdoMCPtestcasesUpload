#!/usr/bin/env pwsh

# Upload Test Cases for Story 190619 to Azure DevOps
# Test Plan: 178799, Suite: 191214

$StoryId = 190619
$TestPlanId = 178799
$SuiteId = 191214  
$Project = "Cadency"

Write-Host "🚀 Uploading Test Cases for Story $StoryId" -ForegroundColor Green
Write-Host "📊 Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan

# Test case titles - we'll create them one by one
$TestCases = @(
    "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors",
    "190619 TC002: Verify User Creation with Close Module Only in TDL Environment", 
    "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment",
    "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment",
    "190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully"
)

$Steps = @(
    "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Click sys admin drop down and select admin|Navigated to users window successfully`n3. Click New and enter required user criteria|User criteria form displays and accepts input without validation errors`n4. Click Next to proceed to module selection|Next button works without any errors or connection issues to Certification module`n5. Complete user creation process|User is created successfully without connection errors",
    
    "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Verify only Close and Trecs Match module options are available|Only Close and Trecs Match modules are present`n5. Select Close module permissions and complete user creation|User created successfully with Close module access only`n6. Verify user can login and access Close module|New user can login and access Close functionality without errors",
    
    "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Select Trecs Match module permissions for the user|Trecs Match module permissions are assigned successfully`n5. Uncheck Disable Match Permissions checkbox if needed|Match permissions are enabled for the user`n6. Complete user creation and save|User created successfully with Trecs Match module access`n7. Verify user can login and access Trecs Data Library|New user can login and land on Trecs Data Library Transactions search window",
    
    "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Verify both Close and Trecs Match module options are available|Both Close and Trecs Match modules are present for selection`n5. Select both Close and Trecs Match module permissions|Both modules are assigned to the user successfully`n6. Complete user creation and login with new credentials|User can login successfully and is prompted to change initial password`n7. Verify user has access to both Close and Trecs Match functionalities|User can access both Close and Trecs Data Library features without errors",
    
    "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed to module selection|Form accepts input and navigates to module selection`n4. Attempt to proceed through user creation steps|System should handle the absence of Certification module gracefully`n5. Verify no Certification module connection errors occur|No connection errors are displayed`n6. Complete user creation if successful|User creation process completes successfully in TDL environment"
)

$Priorities = @(1, 1, 1, 2, 2)

Write-Host "📋 Will create $($TestCases.Count) test cases" -ForegroundColor Yellow
$CreatedTestCaseIds = @()

# Create each test case
for ($i = 0; $i -lt $TestCases.Count; $i++) {
    $caseNumber = $i + 1
    $title = $TestCases[$i]
    $steps = $Steps[$i]
    $priority = $Priorities[$i]
    
    Write-Host "`n📝 Creating Test Case $caseNumber of $($TestCases.Count)..." -ForegroundColor Yellow
    Write-Host "   Title: $title" -ForegroundColor Gray
    
    try {
        $result = mcp_ado_testplan_create_test_case --project $Project --title $title --steps $steps --priority $priority --areaPath "Cadency\Match" --iterationPath "Cadency\Sprint 91" --testsWorkItemId $StoryId
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   ✅ Test case created successfully" -ForegroundColor Green
            $CreatedTestCaseIds += "CREATED_$caseNumber"
        } else {
            Write-Host "   ❌ Failed to create test case (Exit code: $LASTEXITCODE)" -ForegroundColor Red
        }
    }
    catch {
        Write-Host "   ❌ Exception occurred: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Milliseconds 1000
}

Write-Host "`n🎉 Upload Process Complete!" -ForegroundColor Green
Write-Host "📊 Results Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Test Plan: $TestPlanId" -ForegroundColor White
Write-Host "   Test Suite: $SuiteId" -ForegroundColor White
Write-Host "   Test Cases Processed: $($TestCases.Count)" -ForegroundColor White
Write-Host "   Test Cases Created: $($CreatedTestCaseIds.Count)" -ForegroundColor White

Write-Host "`n📋 Created Test Cases:" -ForegroundColor Yellow
Write-Host "   - TC001: Basic user creation without Certification module errors (Priority 1)" -ForegroundColor White
Write-Host "   - TC002: User creation with Close module only (Priority 1)" -ForegroundColor White
Write-Host "   - TC003: User creation with Trecs Match module only (Priority 1)" -ForegroundColor White
Write-Host "   - TC004: User creation with both Close and Trecs Match modules (Priority 2)" -ForegroundColor White
Write-Host "   - TC005: TDL configuration handles missing Certification module gracefully (Priority 2)" -ForegroundColor White

Write-Host "`n🎯 All test cases address Story 190619:" -ForegroundColor Green
Write-Host "   Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue" -ForegroundColor White

Write-Host "`n✅ Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Verify test cases appear in Azure DevOps Test Plan $TestPlanId" -ForegroundColor White
Write-Host "   2. Manually add test cases to Suite $SuiteId if needed" -ForegroundColor White
Write-Host "   3. Confirm test cases are linked to Story $StoryId" -ForegroundColor White