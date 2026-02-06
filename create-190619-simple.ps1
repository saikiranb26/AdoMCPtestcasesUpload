#!/usr/bin/env pwsh

<#
.SYNOPSIS
Create Test Cases for Story 190619 - TDL Edinburgh User Creation Issue (Simplified)

.DESCRIPTION
Creates comprehensive test cases for the user creation bug in TDL Edinburgh environment using simple text format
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

# Function to create test case with simple text steps
function Create-SimpleTestCase {
    param(
        [string]$Title,
        [string]$Steps,
        [int]$Priority = 1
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
            value = "Test case for Story 190619: Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue. This test verifies that user creation works properly in TDL environment without Certification module connection errors."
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
            value = "Cadency\Match"
        },
        @{
            op = "add"
            path = "/fields/System.IterationPath"
            value = "Cadency\Sprint 91"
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
        Write-Host "Creating test case: $Title" -ForegroundColor Yellow
        $response = Invoke-RestMethod -Uri $createUri -Method POST -Body $jsonBody -Headers $headers
        Write-Host "✅ Created Test Case ID: $($response.id) - $Title" -ForegroundColor Green
        return $response.id
    }
    catch {
        Write-Host "❌ Failed to create test case: $Title" -ForegroundColor Red
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $errorDetails = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($errorDetails)
            $errorBody = $reader.ReadToEnd()
            Write-Host "Error Details: $errorBody" -ForegroundColor Red
        }
        return $null
    }
}

# Test Case 1: Basic user creation without Certification module errors
Write-Host "`n📝 Creating Test Case 1..." -ForegroundColor Yellow
$steps1 = "1. Log into TDL as system administrator | Successfully logged in as system administrator`n2. Click sys admin drop down and select admin | Navigated to users window successfully`n3. Click New and enter required user criteria (username, email, role) | User criteria form displays and accepts input without validation errors`n4. Click Next to proceed to module selection | Next button works without any errors or connection issues to Certification module`n5. Complete user creation process | User is created successfully without 'Not able to connect to Certification module' error"

$testCaseId1 = Create-SimpleTestCase -Title "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors" -Steps $steps1 -Priority 1

# Test Case 2: User creation with Close module only  
Write-Host "`n📝 Creating Test Case 2..." -ForegroundColor Yellow
$steps2 = "1. Log into TDL as system administrator | Successfully logged in as system administrator`n2. Navigate to user management and click New user | New user creation form displays properly`n3. Fill in required user details and proceed through steps | Form accepts user details without validation errors`n4. Verify only Close and Trecs Match module options are available | Only Close and Trecs Match modules are present, Certification module is not available`n5. Select Close module permissions and complete user creation | User created successfully with Close module access only`n6. Verify user can login and access Close module | New user can login and access Close functionality without errors"

$testCaseId2 = Create-SimpleTestCase -Title "190619 TC002: Verify User Creation with Close Module Only in TDL Environment" -Steps $steps2 -Priority 1

# Test Case 3: User creation with Trecs Match module only
Write-Host "`n📝 Creating Test Case 3..." -ForegroundColor Yellow  
$steps3 = "1. Log into TDL as system administrator | Successfully logged in as system administrator`n2. Navigate to user management and click New user | New user creation form displays properly`n3. Fill in required user details and proceed through steps | Form accepts user details without validation errors`n4. Select Trecs Match module permissions for the user | Trecs Match module permissions are assigned successfully`n5. Uncheck Disable Match Permissions checkbox if needed | Match permissions are enabled for the user`n6. Complete user creation and save | User created successfully with Trecs Match module access`n7. Verify user can login and access Trecs Data Library | New user can login and land on Trecs Data Library Transactions search window"

$testCaseId3 = Create-SimpleTestCase -Title "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment" -Steps $steps3 -Priority 1

# Test Case 4: User creation with both modules
Write-Host "`n📝 Creating Test Case 4..." -ForegroundColor Yellow
$steps4 = "1. Log into TDL as system administrator | Successfully logged in as system administrator`n2. Navigate to user management and click New user | New user creation form displays properly`n3. Fill in required user details and proceed through steps | Form accepts user details without validation errors`n4. Verify both Close and Trecs Match module options are available | Both Close and Trecs Match modules are present for selection`n5. Select both Close and Trecs Match module permissions | Both modules are assigned to the user successfully`n6. Complete user creation and login with new credentials | User can login successfully and is prompted to change initial password`n7. Verify user has access to both Close and Trecs Match functionalities | User can access both Close and Trecs Data Library features without errors"

$testCaseId4 = Create-SimpleTestCase -Title "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment" -Steps $steps4 -Priority 2

# Collect created test case IDs
$createdTestCases = @()
if ($testCaseId1) { $createdTestCases += $testCaseId1 }
if ($testCaseId2) { $createdTestCases += $testCaseId2 }  
if ($testCaseId3) { $createdTestCases += $testCaseId3 }
if ($testCaseId4) { $createdTestCases += $testCaseId4 }

Write-Host "`n🎉 Test Case Generation Complete!" -ForegroundColor Green
if ($createdTestCases.Count -gt 0) {
    Write-Host "📊 Created Test Cases: $($createdTestCases -join ', ')" -ForegroundColor Cyan
    Write-Host "🔗 Test Plan: $TestPlanId, Suite: $SuiteId" -ForegroundColor Cyan
    
    Write-Host "`nTo add these test cases to the test suite, run:" -ForegroundColor Yellow
    Write-Host "mcp_ado_testplan_add_test_cases_to_suite --project Cadency --planId $TestPlanId --suiteId $SuiteId --testCaseIds '$($createdTestCases -join ',')'" -ForegroundColor White
}
else {
    Write-Host "❌ No test cases were created successfully" -ForegroundColor Red
}