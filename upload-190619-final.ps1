#!/usr/bin/env pwsh

# Upload Test Cases for Story 190619 to Azure DevOps
# Test Plan: 178799, Suite: 191214

$StoryId = 190619
$TestPlanId = 178799
$SuiteId = 191214  
$Project = "Cadency"

Write-Host "🚀 Uploading Test Cases for Story $StoryId" -ForegroundColor Green
Write-Host "📊 Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan

$CreatedTestCaseIds = @()

Write-Host "`n📝 Creating Test Case 1..." -ForegroundColor Yellow
try {
    $result1 = mcp_ado_testplan_create_test_case --project $Project --title "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors" --steps "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Click sys admin drop down and select admin|Navigated to users window successfully`n3. Click New and enter required user criteria|User criteria form displays and accepts input`n4. Click Next to proceed to module selection|Next button works without connection errors`n5. Complete user creation process|User is created successfully" --priority 1 --areaPath "Cadency\Match" --iterationPath "Cadency\Sprint 91" --testsWorkItemId $StoryId
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Test Case 1 created successfully" -ForegroundColor Green
        $CreatedTestCaseIds += "TC1_CREATED"
    }
} catch {
    Write-Host "   ❌ Failed to create Test Case 1" -ForegroundColor Red
}

Write-Host "`n📝 Creating Test Case 2..." -ForegroundColor Yellow
try {
    $result2 = mcp_ado_testplan_create_test_case --project $Project --title "190619 TC002: Verify User Creation with Close Module Only in TDL Environment" --steps "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details|Form accepts user details without validation errors`n4. Verify only Close and Trecs Match modules are available|Only Close and Trecs Match modules are present`n5. Select Close module permissions|User created successfully with Close module access`n6. Verify user can login and access Close module|New user can access Close functionality" --priority 1 --areaPath "Cadency\Match" --iterationPath "Cadency\Sprint 91" --testsWorkItemId $StoryId
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Test Case 2 created successfully" -ForegroundColor Green
        $CreatedTestCaseIds += "TC2_CREATED"
    }
} catch {
    Write-Host "   ❌ Failed to create Test Case 2" -ForegroundColor Red
}

Write-Host "`n📝 Creating Test Case 3..." -ForegroundColor Yellow
try {
    $result3 = mcp_ado_testplan_create_test_case --project $Project --title "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment" --steps "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details|Form accepts user details without validation errors`n4. Select Trecs Match module permissions|Trecs Match module permissions are assigned successfully`n5. Complete user creation and save|User created successfully with Trecs Match module access`n6. Verify user can login and access Trecs Data Library|New user can access Trecs Data Library" --priority 1 --areaPath "Cadency\Match" --iterationPath "Cadency\Sprint 91" --testsWorkItemId $StoryId
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Test Case 3 created successfully" -ForegroundColor Green
        $CreatedTestCaseIds += "TC3_CREATED"
    }
} catch {
    Write-Host "   ❌ Failed to create Test Case 3" -ForegroundColor Red
}

Write-Host "`n📝 Creating Test Case 4..." -ForegroundColor Yellow
try {
    $result4 = mcp_ado_testplan_create_test_case --project $Project --title "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules" --steps "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details|Form accepts user details without validation errors`n4. Select both Close and Trecs Match module permissions|Both modules are assigned successfully`n5. Complete user creation and login with new credentials|User can login successfully`n6. Verify access to both modules|User can access both Close and Trecs Data Library features" --priority 2 --areaPath "Cadency\Match" --iterationPath "Cadency\Sprint 91" --testsWorkItemId $StoryId
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Test Case 4 created successfully" -ForegroundColor Green
        $CreatedTestCaseIds += "TC4_CREATED"
    }
} catch {
    Write-Host "   ❌ Failed to create Test Case 4" -ForegroundColor Red
}

Write-Host "`n📝 Creating Test Case 5..." -ForegroundColor Yellow
try {
    $result5 = mcp_ado_testplan_create_test_case --project $Project --title "190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module" --steps "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details|Form accepts input and navigates to module selection`n4. Attempt to proceed through user creation steps|System handles the absence of Certification module gracefully`n5. Verify no connection errors occur|No connection errors are displayed`n6. Complete user creation successfully|User creation process completes in TDL environment" --priority 2 --areaPath "Cadency\Match" --iterationPath "Cadency\Sprint 91" --testsWorkItemId $StoryId
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Test Case 5 created successfully" -ForegroundColor Green
        $CreatedTestCaseIds += "TC5_CREATED"
    }
} catch {
    Write-Host "   ❌ Failed to create Test Case 5" -ForegroundColor Red
}

Write-Host "`n🎉 Test Case Creation Complete!" -ForegroundColor Green
Write-Host "📊 Results Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Test Plan: $TestPlanId" -ForegroundColor White
Write-Host "   Test Suite: $SuiteId" -ForegroundColor White
Write-Host "   Test Cases Created: $($CreatedTestCaseIds.Count)/5" -ForegroundColor White

Write-Host "`n📋 Created Test Cases:" -ForegroundColor Yellow
Write-Host "   - TC001: Basic user creation without Certification module errors (Priority 1)" -ForegroundColor White
Write-Host "   - TC002: User creation with Close module only (Priority 1)" -ForegroundColor White
Write-Host "   - TC003: User creation with Trecs Match module only (Priority 1)" -ForegroundColor White
Write-Host "   - TC004: User creation with both modules (Priority 2)" -ForegroundColor White
Write-Host "   - TC005: TDL configuration handles missing Certification module (Priority 2)" -ForegroundColor White

Write-Host "`n🎯 All test cases address Story 190619:" -ForegroundColor Green
Write-Host "   Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue" -ForegroundColor White

Write-Host "`n✅ Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Verify test cases appear in Azure DevOps Test Plan $TestPlanId" -ForegroundColor White
Write-Host "   2. Check if test cases were automatically added to Suite $SuiteId" -ForegroundColor White
Write-Host "   3. If needed, manually add test cases to the suite" -ForegroundColor White
Write-Host "   4. Confirm test cases are linked to Story $StoryId" -ForegroundColor White

Write-Host "`nNote: To add test cases to suite manually, use:" -ForegroundColor Cyan
Write-Host "mcp_ado_testplan_add_test_cases_to_suite --project $Project --planId $TestPlanId --suiteId $SuiteId --testCaseIds 'ACTUAL_IDS'" -ForegroundColor Gray