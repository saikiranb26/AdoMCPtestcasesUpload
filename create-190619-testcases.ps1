#!/usr/bin/env pwsh

<#
.SYNOPSIS
Upload Test Cases for Story 190619 to Test Suite 191214

.DESCRIPTION
Creates and uploads test cases for Story 190619 to the specified test plan and suite

.EXAMPLE
.\create-190619-testcases.ps1
#>

# Configuration
$StoryId = 190619
$TestPlanId = $ado.TestPlanId
$SuiteId = $ado.SuiteId
if (-not $TestPlanId -or -not $SuiteId) { throw "Missing AZDO_TESTPLAN_ID or AZDO_SUITE_ID" }
$Project = "Cadency"
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$OrgUrl = "https://dev.azure.com/$($ado.Org)"
$PAT = $ado.Pat
if (-not $Project) { $Project = $ado.Project }

Write-Host "🚀 Creating Test Cases for Story $StoryId" -ForegroundColor Green
Write-Host "📊 Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan

# Create authentication header
$encodedPat = [System.Convert]::ToBase64String([System.Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    'Authorization' = "Basic $encodedPat"
    'Content-Type' = 'application/json-patch+json'
}

# Test Case 1
Write-Host "`n📝 Creating Test Case 1..." -ForegroundColor Yellow
$testCase1 = @(
    @{
        op = "add"
        path = "/fields/System.Title"
        value = "190619 Verify User Creation in TDL Edinburgh Environment Works Successfully"
    },
    @{
        op = "add"
        path = "/fields/System.AreaPath"
        value = "Cadency\Match"
    },
    @{
        op = "add"
        path = "/fields/System.IterationPath"
        value = "Cadency\Sprint 91"
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.Common.Priority"
        value = 1
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.TCM.Steps"
        value = "<steps><step id=`"1`"><parameterizedString isformatted=`"true`">Navigate to the TDL Edinburgh environment user management interface</parameterizedString><parameterizedString isformatted=`"true`">User management interface loads successfully and is accessible</parameterizedString></step><step id=`"2`"><parameterizedString isformatted=`"true`">Click on Create New User button or option</parameterizedString><parameterizedString isformatted=`"true`">New user creation form is displayed without any errors</parameterizedString></step><step id=`"3`"><parameterizedString isformatted=`"true`">Fill in required user details username email role etc</parameterizedString><parameterizedString isformatted=`"true`">Form fields accept the input without validation errors</parameterizedString></step><step id=`"4`"><parameterizedString isformatted=`"true`">Submit the user creation request</parameterizedString><parameterizedString isformatted=`"true`">User is created successfully without any deploy/config errors and confirmation message is displayed</parameterizedString></step><step id=`"5`"><parameterizedString isformatted=`"true`">Verify the new user appears in the user list</parameterizedString><parameterizedString isformatted=`"true`">New user is visible in the user management list with correct details</parameterizedString></step></steps>"
    }
)

$body1 = $testCase1 | ConvertTo-Json -Depth 10
$uri1 = "$OrgUrl/$Project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response1 = Invoke-RestMethod -Uri $uri1 -Method POST -Headers $headers -Body $body1
    $testCaseId1 = $response1.id
    Write-Host "✅ Created Test Case 1 with ID: $testCaseId1" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to create Test Case 1: $($_.Exception.Message)" -ForegroundColor Red
    $testCaseId1 = $null
}

# Test Case 2
Write-Host "`n📝 Creating Test Case 2..." -ForegroundColor Yellow
$testCase2 = @(
    @{
        op = "add"
        path = "/fields/System.Title"
        value = "190619 Verify TDL Environment Configuration for User Management"
    },
    @{
        op = "add"
        path = "/fields/System.AreaPath"
        value = "Cadency\Match"
    },
    @{
        op = "add"
        path = "/fields/System.IterationPath"
        value = "Cadency\Sprint 91"
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.Common.Priority"
        value = 1
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.TCM.Steps"
        value = "<steps><step id=`"1`"><parameterizedString isformatted=`"true`">Log into TDL Edinburgh environment as administrator</parameterizedString><parameterizedString isformatted=`"true`">Successfully logged in with admin privileges without config errors</parameterizedString></step><step id=`"2`"><parameterizedString isformatted=`"true`">Verify that Close module is properly configured and available</parameterizedString><parameterizedString isformatted=`"true`">Close module is active and properly configured for new users</parameterizedString></step><step id=`"3`"><parameterizedString isformatted=`"true`">Verify that Trecs Match module is properly configured and available</parameterizedString><parameterizedString isformatted=`"true`">Trecs Match module is active and properly configured for new users</parameterizedString></step><step id=`"4`"><parameterizedString isformatted=`"true`">Confirm that Certification module is not present as per TDL specs</parameterizedString><parameterizedString isformatted=`"true`">Certification module is not available in the environment as expected</parameterizedString></step><step id=`"5`"><parameterizedString isformatted=`"true`">Check system logs for any deploy/configuration errors</parameterizedString><parameterizedString isformatted=`"true`">No deployment or configuration errors present in system logs</parameterizedString></step></steps>"
    }
)

$body2 = $testCase2 | ConvertTo-Json -Depth 10
$uri2 = "$OrgUrl/$Project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response2 = Invoke-RestMethod -Uri $uri2 -Method POST -Headers $headers -Body $body2
    $testCaseId2 = $response2.id
    Write-Host "✅ Created Test Case 2 with ID: $testCaseId2" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to create Test Case 2: $($_.Exception.Message)" -ForegroundColor Red
    $testCaseId2 = $null
}

# Test Case 3
Write-Host "`n📝 Creating Test Case 3..." -ForegroundColor Yellow
$testCase3 = @(
    @{
        op = "add"
        path = "/fields/System.Title"
        value = "190619 Verify User Creation with Close and Trecs Match Modules Only"
    },
    @{
        op = "add"
        path = "/fields/System.AreaPath"
        value = "Cadency\Match"
    },
    @{
        op = "add"
        path = "/fields/System.IterationPath"
        value = "Cadency\Sprint 91"
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.Common.Priority"
        value = 2
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.TCM.Steps"
        value = "<steps><step id=`"1`"><parameterizedString isformatted=`"true`">Access the TDL Edinburgh environment user creation form</parameterizedString><parameterizedString isformatted=`"true`">User creation form loads with available module options</parameterizedString></step><step id=`"2`"><parameterizedString isformatted=`"true`">Create a new user and assign Close module permissions</parameterizedString><parameterizedString isformatted=`"true`">User is created with Close module access successfully without errors</parameterizedString></step><step id=`"3`"><parameterizedString isformatted=`"true`">Create a new user and assign Trecs Match module permissions</parameterizedString><parameterizedString isformatted=`"true`">User is created with Trecs Match module access successfully without errors</parameterizedString></step><step id=`"4`"><parameterizedString isformatted=`"true`">Verify that only Close and Trecs Match modules are available for assignment</parameterizedString><parameterizedString isformatted=`"true`">Only Close and Trecs Match options are present Certification is not available</parameterizedString></step><step id=`"5`"><parameterizedString isformatted=`"true`">Test user login with assigned module permissions</parameterizedString><parameterizedString isformatted=`"true`">Created users can login and access their assigned modules without config issues</parameterizedString></step></steps>"
    }
)

$body3 = $testCase3 | ConvertTo-Json -Depth 10
$uri3 = "$OrgUrl/$Project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response3 = Invoke-RestMethod -Uri $uri3 -Method POST -Headers $headers -Body $body3
    $testCaseId3 = $response3.id
    Write-Host "✅ Created Test Case 3 with ID: $testCaseId3" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to create Test Case 3: $($_.Exception.Message)" -ForegroundColor Red
    $testCaseId3 = $null
}

# Test Case 4
Write-Host "`n📝 Creating Test Case 4..." -ForegroundColor Yellow
$testCase4 = @(
    @{
        op = "add"
        path = "/fields/System.Title"
        value = "190619 Verify Error Handling During User Creation and Config Issue Resolution"
    },
    @{
        op = "add"
        path = "/fields/System.AreaPath"
        value = "Cadency\Match"
    },
    @{
        op = "add"
        path = "/fields/System.IterationPath"
        value = "Cadency\Sprint 91"
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.Common.Priority"
        value = 1
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.TCM.Steps"
        value = "<steps><step id=`"1`"><parameterizedString isformatted=`"true`">Attempt user creation during potential deployment config issues</parameterizedString><parameterizedString isformatted=`"true`">System handles deployment config issues gracefully with appropriate error messages</parameterizedString></step><step id=`"2`"><parameterizedString isformatted=`"true`">Verify system provides clear error messages for any config issues</parameterizedString><parameterizedString isformatted=`"true`">Error messages clearly indicate the nature of deploy/config problems</parameterizedString></step><step id=`"3`"><parameterizedString isformatted=`"true`">Test user creation retry after resolving any config issues</parameterizedString><parameterizedString isformatted=`"true`">User creation succeeds after deployment/configuration issues are resolved</parameterizedString></step><step id=`"4`"><parameterizedString isformatted=`"true`">Verify system stability during config issue resolution</parameterizedString><parameterizedString isformatted=`"true`">System remains stable and other functions continue working during config fixes</parameterizedString></step><step id=`"5`"><parameterizedString isformatted=`"true`">Confirm all created users function properly after config resolution</parameterizedString><parameterizedString isformatted=`"true`">Previously created and new users all function correctly after config fixes</parameterizedString></step></steps>"
    }
)

$body4 = $testCase4 | ConvertTo-Json -Depth 10
$uri4 = "$OrgUrl/$Project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response4 = Invoke-RestMethod -Uri $uri4 -Method POST -Headers $headers -Body $body4
    $testCaseId4 = $response4.id
    Write-Host "✅ Created Test Case 4 with ID: $testCaseId4" -ForegroundColor Green
}
catch {
    Write-Host "❌ Failed to create Test Case 4: $($_.Exception.Message)" -ForegroundColor Red
    $testCaseId4 = $null
}

# Collect created test case IDs
$createdTestCases = @()
if ($testCaseId1) { $createdTestCases += $testCaseId1 }
if ($testCaseId2) { $createdTestCases += $testCaseId2 }
if ($testCaseId3) { $createdTestCases += $testCaseId3 }
if ($testCaseId4) { $createdTestCases += $testCaseId4 }

Write-Host "`n📋 Adding test cases to Suite $SuiteId..." -ForegroundColor Yellow

# Add test cases to suite
foreach ($testCaseId in $createdTestCases) {
    try {
        $suiteUri = "$OrgUrl/$Project/_apis/test/Plans/$TestPlanId/Suites/$SuiteId/TestCases/$testCaseId" + "?api-version=7.0"
        Invoke-RestMethod -Uri $suiteUri -Method POST -Headers $headers
        Write-Host "✅ Added Test Case $testCaseId to Suite $SuiteId" -ForegroundColor Green
    }
    catch {
        Write-Host "⚠️ Error adding Test Case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 Test Case Upload Complete!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Test Plan ID: $TestPlanId" -ForegroundColor White
Write-Host "   Suite ID: $SuiteId" -ForegroundColor White
Write-Host "   Created Test Cases: $($createdTestCases.Count)" -ForegroundColor White
if ($createdTestCases.Count -gt 0) {
    Write-Host "   Test Case IDs: $($createdTestCases -join ', ')" -ForegroundColor White
}

$url = "https://trintech-coe.visualstudio.com/Cadency/_testPlans/define?planId=$TestPlanId" + "`&" + "suiteId=$SuiteId"
Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
Write-Host "   $url" -ForegroundColor Blue
