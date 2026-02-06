# PowerShell script to create and upload test cases for Story 184374
# Using Azure DevOps REST API directly

$ErrorActionPreference = "Stop"

# Configuration
$org = 'trintech-coe'
$project = 'Cadency'
$pat = $env:AZDO_PAT
$testPlanId = 176304
$suiteId = 186849
$storyId = 184374

# Test cases data
$testCases = @(
    @{
        title = "184374 - Block access to URLs for users with no permission - legacy pages"
        description = "Verify that users without proper permissions cannot access legacy pages through any method"
        steps = @(
            @{ action = "Login as a user without permission to access legacy pages"; expected = "User is successfully logged in" },
            @{ action = "Navigate to a legacy page URL directly via browser address bar"; expected = "System blocks access and displays appropriate error message" },
            @{ action = "Verify error message is clear and indicates lack of permission"; expected = "Error message clearly states user does not have permission to access this page" },
            @{ action = "Attempt to access legacy page through internal links or navigation"; expected = "All access attempts are blocked consistently" }
        )
    },
    @{
        title = "184374 - Allow access to URLs for users with proper permission - legacy pages"
        description = "Verify that users with proper permissions can access and use legacy pages normally"
        steps = @(
            @{ action = "Login as a user with permission to access legacy pages"; expected = "User is successfully logged in" },
            @{ action = "Navigate to a legacy page URL directly via browser address bar"; expected = "User successfully accesses the legacy page" },
            @{ action = "Verify page content loads correctly and all functionality works"; expected = "Legacy page displays properly with full functionality" },
            @{ action = "Test navigation between legacy pages"; expected = "User can navigate freely between permitted legacy pages" }
        )
    },
    @{
        title = "184374 - Verify permission configuration for legacy page access"
        description = "Verify that permission configuration works correctly and changes are properly audited"
        steps = @(
            @{ action = "Access permission configuration for legacy pages"; expected = "Configuration interface is accessible" },
            @{ action = "Verify permission settings for legacy page access are properly configured"; expected = "Permission settings match security requirements" },
            @{ action = "Test permission changes take effect immediately"; expected = "Permission changes are applied without system restart" },
            @{ action = "Verify audit logging of permission checks"; expected = "All permission checks are logged for security audit" }
        )
    },
    @{
        title = "184374 - Handle edge cases and error scenarios for URL access blocking"
        description = "Verify that all edge cases are handled securely with proper error messages"
        steps = @(
            @{ action = "Test with session timeout during legacy page access attempt"; expected = "System properly handles timeout and blocks access" },
            @{ action = "Test with malformed URLs or injection attempts"; expected = "System securely handles malformed requests" },
            @{ action = "Verify behavior with cached pages or browser back button"; expected = "Access remains blocked through all navigation methods" },
            @{ action = "Test concurrent permission changes during access attempts"; expected = "System handles concurrent changes gracefully" }
        )
    }
)

Write-Host "🚀 Starting Azure DevOps test case creation and upload..." -ForegroundColor Green
Write-Host "Organization: $org" -ForegroundColor Cyan
Write-Host "Project: $project" -ForegroundColor Cyan  
Write-Host "Test Plan ID: $testPlanId" -ForegroundColor Cyan
Write-Host "Suite ID: $suiteId" -ForegroundColor Cyan
Write-Host "Story ID: $storyId" -ForegroundColor Cyan

if (!$pat) {
    Write-Error "❌ AZDO_PAT environment variable not set!"
    exit 1
}

# Create authentication header
$encodedPat = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$pat"))
$headers = @{
    'Authorization' = "Basic $encodedPat"
    'Content-Type' = 'application/json'
}

$createdTestCaseIds = @()

# Create each test case
for ($i = 0; $i -lt $testCases.Count; $i++) {
    $testCase = $testCases[$i]
    Write-Host "`n[$($i+1)/$($testCases.Count)] Creating: $($testCase.title)" -ForegroundColor Yellow
    
    # Format steps for Azure DevOps
    $stepsHtml = ""
    for ($j = 0; $j -lt $testCase.steps.Count; $j++) {
        $step = $testCase.steps[$j]
        $stepId = $j + 1
        $stepsHtml += "<step id=`"$stepId`" type=`"ValidateStep`">"
        $stepsHtml += "<parameterizedString isformatted=`"true`">&lt;DIV&gt;&lt;P&gt;$($step.action)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>"
        $stepsHtml += "<parameterizedString isformatted=`"true`">&lt;DIV&gt;&lt;P&gt;$($step.expected)&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>"
        $stepsHtml += "<description/></step>"
    }
    $stepsXml = "<steps id=`"0`" last=`"$($testCase.steps.Count)`">$stepsHtml</steps>"
    
    # Create work item payload
    $workItemData = @(
        @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
        @{ op = "add"; path = "/fields/System.Title"; value = $testCase.title },
        @{ op = "add"; path = "/fields/System.Description"; value = $testCase.description },
        @{ op = "add"; path = "/fields/Microsoft.VSTS.TCM.Steps"; value = $stepsXml },
        @{ op = "add"; path = "/fields/System.AreaPath"; value = $project },
        @{ op = "add"; path = "/fields/System.IterationPath"; value = "$project\Sprint 88" },
        @{ op = "add"; path = "/fields/System.State"; value = "Design" },
        @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = 1 },
        @{ op = "add"; path = "/relations/-"; value = @{
            rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
            url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$storyId"
            attributes = @{ comment = "Test case for user story $storyId" }
        }}
    )
    
    $body = $workItemData | ConvertTo-Json -Depth 10
    $uri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.1"
    
    try {
        $response = Invoke-RestMethod -Uri $uri -Method POST -Headers $headers -Body $body
        $testCaseId = $response.id
        $createdTestCaseIds += $testCaseId
        Write-Host "✅ Created Test Case ID: $testCaseId" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $statusCode = $_.Exception.Response.StatusCode
            Write-Host "Status Code: $statusCode" -ForegroundColor Red
        }
    }
}

# Add test cases to suite
if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "`n🎯 Adding $($createdTestCaseIds.Count) test cases to Suite $suiteId..." -ForegroundColor Green
    
    foreach ($testCaseId in $createdTestCaseIds) {
        Write-Host "Adding test case $testCaseId to suite..." -ForegroundColor Yellow
        
        $addToSuiteBody = @{
            testCaseId = $testCaseId
        } | ConvertTo-Json
        
        $addUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$testPlanId/Suites/$suiteId/testcases/$testCaseId" + "?api-version=7.1"
        
        try {
            $addResponse = Invoke-RestMethod -Uri $addUri -Method POST -Headers $headers -Body $addToSuiteBody
            Write-Host "✅ Added test case $testCaseId to suite $suiteId" -ForegroundColor Green
        }
        catch {
            Write-Host "❌ Failed to add test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Red
            if ($_.Exception.Response) {
                $statusCode = $_.Exception.Response.StatusCode
                Write-Host "Status Code: $statusCode" -ForegroundColor Red
            }
        }
    }
    
    Write-Host "`n🎉 Upload completed successfully!" -ForegroundColor Green
    Write-Host "📊 Summary:" -ForegroundColor Cyan
    Write-Host "• Created $($createdTestCaseIds.Count) test cases" -ForegroundColor White
    Write-Host "• Added to Test Plan: $testPlanId" -ForegroundColor White
    Write-Host "• Added to Test Suite: $suiteId" -ForegroundColor White
    Write-Host "• Test Case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor White
    Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
    Write-Host "https://dev.azure.com/$org/$project/_testPlans" -ForegroundColor Blue
}
else {
    Write-Host "`n❌ No test cases were created successfully." -ForegroundColor Red
}