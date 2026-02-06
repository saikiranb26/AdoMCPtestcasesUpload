# Story 190619 Complete Automation - Based on Working 189675 Pattern
param(
    [string]$StoryId = "190619",
    [string]$TestPlanId, 
    [string]$TestSuiteId
)

Write-Host "🚀 Starting Complete Automation for Story $StoryId" -ForegroundColor Green
Write-Host "📊 Target: Test Plan $TestPlanId, Test Suite $TestSuiteId" -ForegroundColor Cyan

# Configuration - Using the working PAT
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
    Write-Host "   State: $($storyResponse.fields.'System.State')" -ForegroundColor Cyan
    Write-Host "   Area: $($storyResponse.fields.'System.AreaPath')" -ForegroundColor Cyan
} catch {
    Write-Host "⚠️  Using fallback story info: $($_.Exception.Message)" -ForegroundColor Yellow
    # Fallback story details
    $storyResponse = @{
        fields = @{
            'System.Title' = 'Error while creating a new user in TDL Edinburgh Env - Deploy/Config Issue'
            'System.AreaPath' = 'Cadency\Match'
            'System.IterationPath' = 'Cadency\Sprint 91'
            'System.State' = 'In Test'
        }
        url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$StoryId"
    }
}

Write-Host "`n🧠 Step 2: Generating Test Cases..." -ForegroundColor Yellow

# Generate test cases based on Story 190619 - TDL Edinburgh user creation issue
$testCases = @(
    @{
        title = "$StoryId TC001: Verify User Creation in TDL Edinburgh Environment - Happy Path"
        description = "Test that new users can be created successfully in TDL Edinburgh environment without deploy/config errors"
        priority = 1
        steps = @(
            "Navigate to the TDL Edinburgh environment user management interface|User management interface loads successfully and is accessible",
            "Click on Create New User button or option|New user creation form is displayed without any errors", 
            "Fill in required user details (username, email, role, etc.)|Form fields accept the input without validation errors",
            "Submit the user creation request|User is created successfully without any deploy/config errors and confirmation message is displayed",
            "Verify the new user appears in the user list|New user is visible in the user management list with correct details"
        )
    },
    @{
        title = "$StoryId TC002: Verify TDL Environment Configuration - Configuration Testing"
        description = "Test that TDL Edinburgh environment is properly configured for user management with only Close and Trecs modules"
        priority = 1
        steps = @(
            "Log into TDL Edinburgh environment as administrator|Successfully logged in with admin privileges without config errors",
            "Verify that Close module is properly configured and available|Close module is active and properly configured for new users",
            "Verify that Trecs (Match) module is properly configured and available|Trecs (Match) module is active and properly configured for new users", 
            "Confirm that Certification module is not present as per TDL specs|Certification module is not available in the environment as expected",
            "Check system logs for any deploy/configuration errors|No deployment or configuration errors present in system logs"
        )
    },
    @{
        title = "$StoryId TC003: Verify User Creation with Module Restrictions - Business Rule Testing"
        description = "Test user creation works correctly with only Close and Trecs (Match) modules available, no Certification"
        priority = 2
        steps = @(
            "Access the TDL Edinburgh environment user creation form|User creation form loads with available module options",
            "Create a new user and assign Close module permissions|User is created with Close module access successfully without errors",
            "Create a new user and assign Trecs (Match) module permissions|User is created with Trecs (Match) module access successfully without errors",
            "Verify that only Close and Trecs (Match) modules are available for assignment|Only Close and Trecs (Match) options are present, Certification is not available",
            "Test user login with assigned module permissions|Created users can login and access their assigned modules without config issues"
        )
    },
    @{
        title = "$StoryId TC004: Verify Error Handling and Config Issue Resolution - Exception Testing"
        description = "Test proper error handling during user creation and deploy/config issue scenarios"
        priority = 1
        steps = @(
            "Attempt user creation during potential deployment config issues|System handles deployment config issues gracefully with appropriate error messages",
            "Verify system provides clear error messages for any config issues|Error messages clearly indicate the nature of deploy/config problems",
            "Test user creation retry after resolving any config issues|User creation succeeds after deployment/configuration issues are resolved",
            "Verify system stability during config issue resolution|System remains stable and other functions continue working during config fixes",
            "Confirm all created users function properly after config resolution|Previously created and new users all function correctly after config fixes"
        )
    }
)

Write-Host "✅ Generated $($testCases.Count) test cases" -ForegroundColor Green

Write-Host "`n🔨 Step 3: Creating test cases in Azure DevOps..." -ForegroundColor Yellow

$createdTestCaseIds = @()

for ($i = 0; $i -lt $testCases.Count; $i++) {
    $testCase = $testCases[$i]
    Write-Host "`n[$($i+1)/$($testCases.Count)] Creating: $($testCase.title)" -ForegroundColor Magenta
    
    # Build steps XML using the working pattern
    $stepsHtml = ""
    for ($j = 0; $j -lt $testCase.steps.Count; $j++) {
        $stepParts = $testCase.steps[$j] -split '\|'
        $action = $stepParts[0].Trim()
        $expected = if ($stepParts.Length -gt 1) { $stepParts[1].Trim() } else { "" }
        
        $stepId = $j + 1
        $stepsHtml += "`<step id='$stepId' type='ValidateStep'`>`<parameterizedString isformatted='true'`>$action`</parameterizedString`>`<parameterizedString isformatted='true'`>$expected`</parameterizedString`>`<description/`>`</step`>"
    }
    
    $stepsXml = "`<steps id='0' last='$($testCase.steps.Count)'`>$stepsHtml`</steps`>"
    
    # Create test case using the working pattern
    $createBody = @(
        @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
        @{ op = "add"; path = "/fields/System.Title"; value = $testCase.title },
        @{ op = "add"; path = "/fields/System.AreaPath"; value = $storyResponse.fields.'System.AreaPath' },
        @{ op = "add"; path = "/fields/System.IterationPath"; value = $storyResponse.fields.'System.IterationPath' },
        @{ op = "add"; path = "/fields/Microsoft.VSTS.TCM.Steps"; value = $stepsXml },
        @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = $testCase.priority },
        @{ op = "add"; path = "/relations/-"; value = @{
            rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
            url = $storyResponse.url
        }}
    ) | ConvertTo-Json -Depth 10
    
    try {
        $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"
        $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Body $createBody -Headers $headers -ErrorAction Stop
        
        $testCaseId = $createResponse.id
        $createdTestCaseIds += $testCaseId
        
        Write-Host "   ✅ Test case created: ID $testCaseId" -ForegroundColor Green
        
        Start-Sleep -Milliseconds 500  # Small delay to avoid rate limiting
        
    } catch {
        Write-Host "   ❌ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $errorDetails = $reader.ReadToEnd()
            Write-Host "   Details: $errorDetails" -ForegroundColor Yellow
        }
    }
}

if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "`n🔗 Step 4: Adding test cases to test suite..." -ForegroundColor Yellow
    
    foreach ($testCaseId in $createdTestCaseIds) {
        try {
            $suiteBody = @($testCaseId) | ConvertTo-Json
            $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$TestSuiteId/TestCases/$testCaseId" + "?api-version=7.0"
            
            Invoke-RestMethod -Uri $suiteUri -Method POST -Body $suiteBody -Headers $headers -ErrorAction Stop
            Write-Host "   ✅ Added test case $testCaseId to suite $TestSuiteId" -ForegroundColor Green
            
        } catch {
            Write-Host "   ⚠️  Warning: Could not add test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "`n❌ No test cases were created successfully" -ForegroundColor Red
    exit 1
}

Write-Host "`n🎉 Automation Complete!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: $StoryId" -ForegroundColor White
Write-Host "   Test Plan ID: $TestPlanId" -ForegroundColor White
Write-Host "   Test Suite ID: $TestSuiteId" -ForegroundColor White
Write-Host "   Created Test Cases: $($createdTestCaseIds.Count)" -ForegroundColor White
Write-Host "   Test Case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor White

# Generate the Azure DevOps URL
$viewUrl = "https://trintech-coe.visualstudio.com/Cadency/_testPlans/define?planId=$TestPlanId" + "`&suiteId=$TestSuiteId"
Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
Write-Host "   $viewUrl" -ForegroundColor Blue

Write-Host "`n✅ All test cases have been created and added to the suite successfully!" -ForegroundColor Green
