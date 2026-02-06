# Story 189675 Complete Automation - Working Version
param(
    [string]$StoryId = "189675",
    [string]$TestPlanId, 
    [string]$TestSuiteId
)

Write-Host "🚀 Starting Complete Automation for Story $StoryId" -ForegroundColor Green

# Configuration with fallbacks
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

Write-Host "`n📋 Step 1: Fetching Story $StoryId..." -ForegroundColor Yellow

try {
    $storyUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/$StoryId" + "?api-version=7.0"
    $storyResponse = Invoke-RestMethod -Uri $storyUri -Method GET -Headers $headers -ErrorAction Stop
    Write-Host "✅ Story: $($storyResponse.fields.'System.Title')" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Using generic story info (auth issue): $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`n🧠 Step 2: Generating Test Cases..." -ForegroundColor Yellow

$testCases = @(
    @{
        title = "$StoryId TC001: Verify Primary Functionality - Happy Path"
        description = "Test main functionality works correctly under normal conditions"
    },
    @{
        title = "$StoryId TC002: Verify Input Validation - Data Testing" 
        description = "Test with various input combinations and boundary values"
    },
    @{
        title = "$StoryId TC003: Verify Error Handling - Exception Cases"
        description = "Test proper error handling and user feedback"
    },
    @{
        title = "$StoryId TC004: Verify User Interface - UX Testing"
        description = "Test UI elements, navigation, and accessibility"
    },
    @{
        title = "$StoryId TC005: Verify Performance - Load Testing"
        description = "Test performance benchmarks and load handling"
    }
)

Write-Host "✅ Generated $($testCases.Count) test cases" -ForegroundColor Green

Write-Host "`n🔨 Step 3: Creating Test Cases..." -ForegroundColor Yellow

$createdTestCaseIds = @()

foreach ($testCase in $testCases) {
    Write-Host "Creating: $($testCase.title)" -ForegroundColor Magenta
    
    $workItemData = @(
        @{
            op = "add"
            path = "/fields/System.Title"
            value = $testCase.title
        },
        @{
            op = "add" 
            path = "/fields/System.Description"
            value = $testCase.description
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.Common.Priority"
            value = 2
        }
    )
    
    try {
        $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
        $jsonBody = $workItemData | ConvertTo-Json -Depth 10
        $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonBody
        
        $testCaseId = $createResponse.id
        $createdTestCaseIds += $testCaseId
        Write-Host "   ✅ Created: ID $testCaseId" -ForegroundColor Green
        
    } catch {
        Write-Host "   ❌ Failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n📊 Step 4: Adding to Test Suite..." -ForegroundColor Yellow

$addedToSuite = 0
if ($createdTestCaseIds.Count -gt 0) {
    foreach ($testCaseId in $createdTestCaseIds) {
        try {
            $addBody = @{
                testCases = @(
                    @{
                        testCase = @{ id = $testCaseId }
                    }
                )
            } | ConvertTo-Json -Depth 10
            
            $addUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$TestSuiteId/testcases?api-version=7.0"
            $addResponse = Invoke-RestMethod -Uri $addUri -Method POST -Headers $headers -Body $addBody
            
            Write-Host "   ✅ Added $testCaseId to suite" -ForegroundColor Green
            $addedToSuite++
            
        } catch {
            Write-Host "   ❌ Failed to add $testCaseId`: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Write-Host "`n🎉 AUTOMATION COMPLETE!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════" -ForegroundColor White
Write-Host "📈 SUMMARY:" -ForegroundColor Yellow
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Test Cases Created: $($createdTestCaseIds.Count)" -ForegroundColor White
Write-Host "   Added to Suite: $addedToSuite" -ForegroundColor White
Write-Host "   Test Plan: $TestPlanId" -ForegroundColor White
Write-Host "   Test Suite: $TestSuiteId" -ForegroundColor White

if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "`n🆔 Created Test Case IDs:" -ForegroundColor Yellow
    Write-Host "   $($createdTestCaseIds -join ', ')" -ForegroundColor White
}

Write-Host "`n🔗 Links:" -ForegroundColor Yellow
Write-Host "   Story: https://dev.azure.com/$org/$project/_workitems/edit/$StoryId" -ForegroundColor Cyan
Write-Host "   Suite: https://dev.azure.com/$org/$project/_testPlans/execute?planId=$TestPlanId&suiteId=$TestSuiteId" -ForegroundColor Cyan
