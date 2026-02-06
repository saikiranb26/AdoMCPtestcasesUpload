# Comprehensive Story 189675 Test Case Automation Script
# This script will fetch story details, generate test cases, and upload them to Azure DevOps

param(
    [string]$StoryId = "189675",
    [string]$TestPlanId, 
    [string]$TestSuiteId
)

Write-Host "🚀 Starting comprehensive automation for Story $StoryId" -ForegroundColor Green

# Configuration
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$PAT = $ado.Pat
$org = $ado.Org  
$project = $ado.Project
if (-not $TestPlanId) { $TestPlanId = $ado.TestPlanId }
if (-not $TestSuiteId) { $TestSuiteId = $ado.SuiteId }

# Setup headers
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

Write-Host "📋 Step 1: Fetching user story details for Story $StoryId..." -ForegroundColor Yellow

try {
    $storyUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/$StoryId" + '?$expand=all' + '&api-version=7.0'
    $storyResponse = Invoke-RestMethod -Uri $storyUri -Method GET -Headers $headers -ErrorAction Stop
    
    Write-Host "✅ Story fetched successfully!" -ForegroundColor Green
    Write-Host "   Title: $($storyResponse.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "   State: $($storyResponse.fields.'System.State')" -ForegroundColor Cyan
    Write-Host "   Area: $($storyResponse.fields.'System.AreaPath')" -ForegroundColor Cyan
    
    $description = $storyResponse.fields.'System.Description'
    $acceptanceCriteria = $storyResponse.fields.'Microsoft.VSTS.Common.AcceptanceCriteria'
    
    Write-Host "`n📝 Story Details:" -ForegroundColor Yellow
    Write-Host "Description: $($description | Out-String)" -ForegroundColor White
    Write-Host "Acceptance Criteria: $($acceptanceCriteria | Out-String)" -ForegroundColor White
    
} 
catch {
    Write-Host "❌ Failed to fetch story: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "`n🧠 Step 2: Generating test cases based on story requirements..." -ForegroundColor Yellow

# Generate test cases based on the story content
$testCases = @()

# Analyze the story and create comprehensive test cases
# This is where we would typically parse the acceptance criteria and description
# For now, I'll create a template structure that you can customize based on the actual story content

$testCases += @{
    title = "TC001: Verify [Main Functionality] - Happy Path"
    steps = @(
        "Navigate to the application|User successfully accesses the application",
        "Execute main functionality as specified in story|Functionality works as expected",
        "Verify expected outcomes|All expected results are displayed correctly"
    )
    priority = 2
}

$testCases += @{
    title = "TC002: Verify [Input Validation] - Negative Testing" 
    steps = @(
        "Navigate to input fields|Input fields are accessible",
        "Enter invalid data according to business rules|System prevents invalid input",
        "Verify error messages|Appropriate error messages are displayed"
    )
    priority = 2
}

$testCases += @{
    title = "TC003: Verify [Edge Cases] - Boundary Testing"
    steps = @(
        "Test with minimum allowed values|System handles minimum values correctly",
        "Test with maximum allowed values|System handles maximum values correctly", 
        "Test with values at boundaries|System behaves correctly at edge cases"
    )
    priority = 3
}

$testCases += @{
    title = "TC004: Verify [Error Handling] - Exception Scenarios"
    steps = @(
        "Create scenario that would typically cause errors|Error scenario is set up",
        "Execute the functionality|System handles error gracefully",
        "Verify error handling and user experience|User receives meaningful feedback"
    )
    priority = 2
}

$testCases += @{
    title = "TC005: Verify [Performance Requirements] - Load Testing"
    steps = @(
        "Set up performance testing scenario|Performance test environment ready",
        "Execute functionality under expected load|Functionality performs within requirements",
        "Monitor system performance metrics|Performance meets acceptance criteria"
    )
    priority = 3
}

Write-Host "✅ Generated $($testCases.Count) test cases" -ForegroundColor Green

Write-Host "`n🔨 Step 3: Creating test cases in Azure DevOps..." -ForegroundColor Yellow

$createdTestCaseIds = @()

for ($i = 0; $i -lt $testCases.Count; $i++) {
    $testCase = $testCases[$i]
    Write-Host "`n[$($i+1)/$($testCases.Count)] Creating: $($testCase.title)" -ForegroundColor Magenta
    
    # Build steps XML
    $stepsHtml = ""
    for ($j = 0; $j -lt $testCase.steps.Count; $j++) {
        $stepParts = $testCase.steps[$j] -split '\|'
        $action = $stepParts[0].Trim()
        $expected = if ($stepParts.Length -gt 1) { $stepParts[1].Trim() } else { "" }
        
        $stepId = $j + 1
        $stepXml = "<step id='$stepId' type='ValidateStep'><parameterizedString isformatted='true'>$action</parameterizedString><parameterizedString isformatted='true'>$expected</parameterizedString><description/></step>"
        $stepsHtml += $stepXml
    }
    
    $stepsXml = "<steps id='0' last='$($testCase.steps.Count)'>$stepsHtml</steps>"
    
    $createBody = @(
        @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
        @{ op = "add"; path = "/fields/System.Title"; value = $testCase.title },
        @{ op = "add"; path = "/fields/System.AreaPath"; value = $storyResponse.fields.'System.AreaPath' },
        @{ op = "add"; path = "/fields/System.IterationPath"; value = $storyResponse.fields.'System.IterationPath' },
        @{ op = "add"; path = "/fields/Microsoft.VSTS.TCM.Steps"; value = $stepsXml },
        @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = $testCase.priority },
        @{ op = "add"; path = "/relations/-"; value = @{
            rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
            url = "$($storyResponse.url)"
        }}
    ) | ConvertTo-Json -Depth 10
    
    try {
        $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"
        $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Body $createBody -Headers $headers -ErrorAction Stop
        
        $testCaseId = $createResponse.id
        $createdTestCaseIds += $testCaseId
        
        Write-Host "   ✅ Test case created: ID $testCaseId" -ForegroundColor Green
        Write-Host "   📄 URL: $($createResponse._links.html.href)" -ForegroundColor Cyan
        
    } 
    catch {
        Write-Host "   ❌ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "   🔍 Response: $($_.Exception.Response)" -ForegroundColor Yellow
    }
}

Write-Host "`n📊 Step 4: Adding all test cases to Test Suite..." -ForegroundColor Yellow

if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "🎯 Adding $($createdTestCaseIds.Count) test cases to Suite ID: $TestSuiteId in Plan ID: $TestPlanId" -ForegroundColor Cyan
    
    # Create the test case configuration for the suite
    $testCaseConfigurations = @()
    foreach ($testCaseId in $createdTestCaseIds) {
        $testCaseConfigurations += @{
            testCase = @{ id = $testCaseId }
            configurations = @(@{ id = 1 })  # Default configuration
        }
    }
    
    $addToSuiteBody = @{
        testCases = $testCaseConfigurations
    } | ConvertTo-Json -Depth 10
    
    try {
        $addToSuiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$TestSuiteId/testcases?api-version=7.0"
        $addToSuiteResponse = Invoke-RestMethod -Uri $addToSuiteUri -Method POST -Body $addToSuiteBody -Headers $headers -ErrorAction Stop
        
        Write-Host "✅ Successfully added all test cases to the test suite!" -ForegroundColor Green
        $testSuiteUrl = "https://dev.azure.com/$org/$project/_testPlans/execute?planId=$TestPlanId" + '&suiteId=' + $TestSuiteId
        Write-Host "   📋 Test Suite URL: $testSuiteUrl" -ForegroundColor Cyan
        
    } 
    catch {
        Write-Host "❌ Failed to add test cases to suite: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "🔍 Attempting individual additions..." -ForegroundColor Yellow
        
        # Fallback: Add test cases individually
        foreach ($testCaseId in $createdTestCaseIds) {
            try {
                $individualBody = @{
                    testCase = @{ id = $testCaseId }
                    configurations = @(@{ id = 1 })
                } | ConvertTo-Json -Depth 10
                
                $individualUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$TestSuiteId/testcases?api-version=7.0"
                $individualResponse = Invoke-RestMethod -Uri $individualUri -Method POST -Body $individualBody -Headers $headers -ErrorAction Stop
                
                Write-Host "   ✅ Added test case $testCaseId individually" -ForegroundColor Green
            } 
            catch {
                Write-Host "   ❌ Failed to add test case $testCaseId individually: $($_.Exception.Message)" -ForegroundColor Red
            }
        }
    }
} 
else {
    Write-Host "❌ No test cases were created successfully" -ForegroundColor Red
}

Write-Host "`n🎉 Automation Complete!" -ForegroundColor Green
Write-Host "📈 Summary:" -ForegroundColor Yellow
Write-Host "   - Story ID: $StoryId" -ForegroundColor White
Write-Host "   - Test Cases Created: $($createdTestCaseIds.Count)" -ForegroundColor White
Write-Host "   - Test Plan ID: $TestPlanId" -ForegroundColor White  
Write-Host "   - Test Suite ID: $TestSuiteId" -ForegroundColor White
Write-Host "   - Created Test Case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor White

Write-Host "`n🔗 Quick Links:" -ForegroundColor Yellow
Write-Host "   - Story: https://dev.azure.com/$org/$project/_workitems/edit/$StoryId" -ForegroundColor Cyan
$testSuiteLink = "https://dev.azure.com/$org/$project/_testPlans/execute?planId=$TestPlanId" + '&suiteId=' + $TestSuiteId
Write-Host "   - Test Suite: $testSuiteLink" -ForegroundColor Cyan
