#!/usr/bin/env pwsh

<#
.SYNOPSIS
Create Test Cases for Story 190619 - TDL Edinburgh User Creation Issue

.DESCRIPTION
Creates comprehensive test cases for the user creation bug in TDL Edinburgh environment
#>

Write-Host "🚀 Creating Test Cases for Story 190619 - TDL Edinburgh User Creation" -ForegroundColor Green

# Load environment variables
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project
$TestPlanId = $ado.TestPlanId
$SuiteId = $ado.SuiteId

Write-Host "✅ Configuration loaded" -ForegroundColor Green
Write-Host "📊 Target: Test Plan $TestPlanId, Suite $SuiteId" -ForegroundColor Cyan

# Create authentication header
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json-patch+json'
}

# Function to create test case
function Create-TestCase {
    param(
        [string]$Title,
        [string]$Steps,
        [int]$Priority = 1,
        [string]$AreaPath = "Cadency\Match",
        [string]$IterationPath = "Cadency\Sprint 91"
    )
    
    $testCaseData = @(
        @{
            op = "add"
            path = "/fields/System.Title"
            value = $Title
        },
        @{
            op = "add"
            path = "/fields/System.Description"
            value = "Test case for Story 190619: Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue"
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.TCM.Steps"
            value = $Steps
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.Common.Priority"
            value = $Priority
        },
        @{
            op = "add"
            path = "/fields/System.AreaPath"
            value = $AreaPath
        },
        @{
            op = "add"
            path = "/fields/System.IterationPath"
            value = $IterationPath
        },
        @{
            op = "add"
            path = "/relations/-"
            value = @{
                rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
                url = "https://dev.azure.com/$org/$project/_apis/wit/workitems/190619"
            }
        }
    )
    
    $jsonBody = $testCaseData | ConvertTo-Json -Depth 10
    $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
    
    try {
        $response = Invoke-RestMethod -Uri $createUri -Method POST -Body $jsonBody -Headers $headers
        Write-Host "✅ Created Test Case: $($response.id) - $Title" -ForegroundColor Green
        return $response.id
    }
    catch {
        Write-Host "❌ Failed to create test case: $Title" -ForegroundColor Red
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# Test Case 1: Basic user creation without Certification module errors
Write-Host "`n📝 Creating Test Case 1..." -ForegroundColor Yellow
$steps1 = @"
<steps id="0" last="5">
<step id="2" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Log into TDL as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Successfully logged in as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Click sys admin drop down and select admin&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigated to users window successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Click New and enter required user criteria (username, email, role)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User criteria form displays and accepts input without validation errors&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Click Next to proceed to module selection&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Next button works without any errors or connection issues to Certification module&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="6" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Complete user creation process&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User is created successfully without "Not able to connect to Certification module" error&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
$testCaseId1 = Create-TestCase -Title "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors" -Steps $steps1 -Priority 1

# Test Case 2: User creation with Close module only
Write-Host "`n📝 Creating Test Case 2..." -ForegroundColor Yellow
$steps2 = @"
<steps id="0" last="6">
<step id="2" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Log into TDL as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Successfully logged in as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigate to user management and click New user&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;New user creation form displays properly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Fill in required user details and proceed through steps&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Form accepts user details without validation errors&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify only Close and Trecs Match module options are available&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Only Close and Trecs Match modules are present, Certification module is not available&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="6" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Select Close module permissions and complete user creation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User created successfully with Close module access only&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="7" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify user can login and access Close module&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;New user can login and access Close functionality without errors&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
$testCaseId2 = Create-TestCase -Title "190619 TC002: Verify User Creation with Close Module Only in TDL Environment" -Steps $steps2 -Priority 1

# Test Case 3: User creation with Trecs Match module only
Write-Host "`n📝 Creating Test Case 3..." -ForegroundColor Yellow
$steps3 = @"
<steps id="0" last="7">
<step id="2" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Log into TDL as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Successfully logged in as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigate to user management and click New user&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;New user creation form displays properly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Fill in required user details and proceed through steps&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Form accepts user details without validation errors&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Select Trecs Match module permissions for the user&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Trecs Match module permissions are assigned successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="6" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Uncheck Disable Match Permissions checkbox if needed&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Match permissions are enabled for the user&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="7" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Complete user creation and save&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User created successfully with Trecs Match module access&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="8" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify user can login and access Trecs Data Library&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;New user can login and land on Trecs Data Library Transactions search window&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
$testCaseId3 = Create-TestCase -Title "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment" -Steps $steps3 -Priority 1

# Test Case 4: User creation with both modules
Write-Host "`n📝 Creating Test Case 4..." -ForegroundColor Yellow
$steps4 = @"
<steps id="0" last="7">
<step id="2" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Log into TDL as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Successfully logged in as system administrator&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigate to user management and click New user&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;New user creation form displays properly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Fill in required user details and proceed through steps&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Form accepts user details without validation errors&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify both Close and Trecs Match module options are available&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Both Close and Trecs Match modules are present for selection&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="6" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Select both Close and Trecs Match module permissions&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Both modules are assigned to the user successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="7" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Complete user creation and login with new credentials&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User can login successfully and is prompted to change initial password&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="8" type="ValidateStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Verify user has access to both Close and Trecs Match functionalities&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User can access both Close and Trecs Data Library features without errors&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
$testCaseId4 = Create-TestCase -Title "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment" -Steps $steps4 -Priority 2

# Collect created test case IDs
$createdTestCases = @()
if ($testCaseId1) { $createdTestCases += $testCaseId1 }
if ($testCaseId2) { $createdTestCases += $testCaseId2 }
if ($testCaseId3) { $createdTestCases += $testCaseId3 }
if ($testCaseId4) { $createdTestCases += $testCaseId4 }

# Add test cases to the test suite if any were created
if ($createdTestCases.Count -gt 0) {
    Write-Host "`n🔗 Adding test cases to Test Suite $SuiteId..." -ForegroundColor Yellow
    
    $addToSuiteData = @{
        testCaseIds = $createdTestCases
    }
    
    $suiteJson = $addToSuiteData | ConvertTo-Json
    $addToSuiteUri = "https://dev.azure.com/$org/$project/_apis/testplan/Plans/$TestPlanId/Suites/$SuiteId/TestCase/$($createdTestCases -join ',')?api-version=7.0"
    
    try {
        Invoke-RestMethod -Uri $addToSuiteUri -Method POST -Body $suiteJson -Headers @{
            Authorization = "Basic $base64AuthInfo"
            'Content-Type' = 'application/json'
        }
        Write-Host "✅ Successfully added $($createdTestCases.Count) test cases to Test Suite $SuiteId" -ForegroundColor Green
    }
    catch {
        Write-Host "⚠️  Test cases created but failed to add to suite: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 Test Case Generation Complete!" -ForegroundColor Green
Write-Host "📊 Created Test Cases: $($createdTestCases -join ', ')" -ForegroundColor Cyan
Write-Host "🔗 Test Plan: $TestPlanId, Suite: $SuiteId" -ForegroundColor Cyan