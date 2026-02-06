# Story 189675 Complete Automation Script
param(
    [string]$StoryId = "189675",
    [string]$TestPlanId,
    [string]$TestSuiteId
)

Write-Host "🚀 Starting automation for Story $StoryId" -ForegroundColor Green

# Configuration
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project
if (-not $TestPlanId) { $TestPlanId = $ado.TestPlanId }
if (-not $TestSuiteId) { $TestSuiteId = $ado.SuiteId }

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

Write-Host "📋 Step 1: Fetching story $StoryId..." -ForegroundColor Yellow

try {
    $storyUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/$StoryId" + "?api-version=7.0"
    $storyResponse = Invoke-RestMethod -Uri $storyUri -Method GET -Headers $headers
    
    Write-Host "✅ Story fetched: $($storyResponse.fields.'System.Title')" -ForegroundColor Green
    Write-Host "   State: $($storyResponse.fields.'System.State')" -ForegroundColor Cyan
    
} catch {
    Write-Host "❌ Failed to fetch story: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n🧠 Step 2: Generating test cases..." -ForegroundColor Yellow

$testCases = @(
    @{
        title = "TC001: Verify Main Functionality - Happy Path"
        steps = "Navigate to the application`nExecute main functionality as specified`nVerify expected outcomes"
    },
    @{
        title = "TC002: Verify Input Validation - Negative Testing" 
        steps = "Navigate to input fields`nEnter invalid data`nVerify error messages"
    },
    @{
        title = "TC003: Verify Edge Cases - Boundary Testing"
        steps = "Test with minimum allowed values`nTest with maximum allowed values`nVerify boundary behavior"
    },
    @{
        title = "TC004: Verify Error Handling - Exception Scenarios"
        steps = "Create error scenario`nExecute functionality`nVerify graceful error handling"
    },
    @{
        title = "TC005: Verify Performance Requirements"
        steps = "Set up performance test`nExecute under load`nMonitor performance metrics"
    }
)

Write-Host "✅ Generated $($testCases.Count) test cases" -ForegroundColor Green

Write-Host "`n🔨 Step 3: Creating test cases..." -ForegroundColor Yellow

$createdTestCaseIds = @()

foreach ($testCase in $testCases) {
    Write-Host "⏳ Creating: $($testCase.title)" -ForegroundColor Magenta
    
    $stepArray = $testCase.steps -split "`n"
    $stepsXml = ""
    for ($i = 0; $i -lt $stepArray.Count; $i++) {
        $stepParts = $stepArray[$i] -split "`|"
        $action = if ($stepParts.Count -gt 0) { $stepParts[0] } else { $stepArray[$i] }
        $expected = if ($stepParts.Count -gt 1) { $stepParts[1] } else { "Expected result" }
        
        $stepsXml += "<step id=`"$($i + 1)`" type=`"ActionStep`">"
        $stepsXml += "<parameterizedString isformatted=`"true`">$action</parameterizedString>"
        $stepsXml += "<parameterizedString isformatted=`"true`">$expected</parameterizedString>"
        $stepsXml += "<description/></step>"
    }
    
    $workItemData = @(
        @{
            op = "add"
            path = "/fields/System.Title"
            value = $testCase.title
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.TCM.Steps"
            value = "<steps>$stepsXml</steps>"
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.Common.Priority"
            value = 2
        },
        @{
            op = "add"
            path = "/relations/-"
            value = @{
                rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
                url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$StoryId"
            }
        }
    )
    
    try {
        $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
        $body = $workItemData | ConvertTo-Json -Depth 10
        $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Body $body -Headers $headers
        
        $testCaseId = $createResponse.id
        $createdTestCaseIds += $testCaseId
        Write-Host "   ✅ Created: ID $testCaseId" -ForegroundColor Green
        
    } catch {
        Write-Host "   ❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n📊 Step 4: Adding to test suite..." -ForegroundColor Yellow

if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "🎯 Adding $($createdTestCaseIds.Count) test cases to suite..." -ForegroundColor Cyan
    
    foreach ($testCaseId in $createdTestCaseIds) {
        try {
            $addUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$TestSuiteId/testcases?api-version=7.0"
            $addBody = @{
                testCases = @(
                    @{
                        testCase = @{ id = $testCaseId }
                    }
                )
            } | ConvertTo-Json -Depth 10
            
            $addResponse = Invoke-RestMethod -Uri $addUri -Method POST -Body $addBody -Headers $headers
            Write-Host "   ✅ Added test case $testCaseId to suite" -ForegroundColor Green
            
        } catch {
            Write-Host "   ❌ Failed to add $testCaseId`: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Write-Host "`n🎉 Automation Complete!" -ForegroundColor Green
Write-Host "📈 Summary:" -ForegroundColor Yellow
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Created Test Cases: $($createdTestCaseIds.Count)" -ForegroundColor White
Write-Host "   Test Plan ID: $TestPlanId" -ForegroundColor White
Write-Host "   Test Suite ID: $TestSuiteId" -ForegroundColor White
Write-Host "   Test Case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor White
