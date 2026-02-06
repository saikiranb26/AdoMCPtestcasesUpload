# PowerShell script to upload test cases for Story 184374
# Load environment variables
. .\Load-ADO-Env.ps1

$organization = $env:AZDO_ORG
$project = $env:AZDO_PROJECT
$pat = $env:AZDO_PAT
$testPlanId = 176304
$suiteId = 186849
$storyId = 184374

Write-Host "🚀 Starting test case creation for Story $storyId" -ForegroundColor Green
Write-Host "Organization: $organization" -ForegroundColor Cyan
Write-Host "Project: $project" -ForegroundColor Cyan
Write-Host "Test Plan: $testPlanId" -ForegroundColor Cyan
Write-Host "Suite: $suiteId" -ForegroundColor Cyan

# Test cases for Story 184374
$testCases = @(
    @{
        Title = "184374 - Block access to URLs for users with no permission - legacy pages"
        Steps = @"
<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Login as a user without permission to access legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User is successfully logged in&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Navigate to a legacy page URL directly via browser address bar&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System blocks access and displays appropriate error message&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify error message is clear and indicates lack of permission&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Error message clearly states user does not have permission to access this page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Attempt to access legacy page through internal links or navigation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All access attempts are blocked consistently&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
        Priority = 1
    },
    @{
        Title = "184374 - Allow access to URLs for users with proper permission - legacy pages"
        Steps = @"
<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Login as a user with permission to access legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User is successfully logged in&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Navigate to a legacy page URL directly via browser address bar&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User successfully accesses the legacy page&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify page content loads correctly and all functionality works&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Legacy page displays properly with full functionality&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Test navigation between legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;User can navigate freely between permitted legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
        Priority = 1
    },
    @{
        Title = "184374 - Verify permission configuration for legacy page access"
        Steps = @"
<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Access permission configuration for legacy pages&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Configuration interface is accessible&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify permission settings for legacy page access are properly configured&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Permission settings match security requirements&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test permission changes take effect immediately&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Permission changes are applied without system restart&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Verify audit logging of permission checks&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All permission checks are logged for security audit&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
        Priority = 2
    },
    @{
        Title = "184374 - Handle edge cases and error scenarios for URL access blocking"
        Steps = @"
<steps id="0">
<step id="2" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test with session timeout during legacy page access attempt&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System properly handles timeout and blocks access&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="3" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test with malformed URLs or injection attempts&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System securely handles malformed requests&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="4" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify behavior with cached pages or browser back button&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Access remains blocked through all navigation methods&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
<step id="5" type="ActionStep">
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;4. Test concurrent permission changes during access attempts&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System handles concurrent changes gracefully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString>
<description/>
</step>
</steps>
"@
        Priority = 2
    }
)

# Test authentication first
Write-Host "`n🔑 Testing authentication..." -ForegroundColor Yellow
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$pat"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

try {
    $testUrl = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/$storyId"
    $testResponse = Invoke-RestMethod -Uri $testUrl -Headers $headers -Method Get
    Write-Host "✅ Authentication successful! Story $storyId found." -ForegroundColor Green
} catch {
    Write-Host "❌ Authentication failed: $_" -ForegroundColor Red
    exit 1
}

$createdTestCases = @()

# Create test cases
foreach ($testCase in $testCases) {
    try {
        Write-Host "`n📝 Creating test case: $($testCase.Title)" -ForegroundColor Cyan
        
        $workItemData = @(
            @{
                op = "add"
                path = "/fields/System.WorkItemType"
                value = "Test Case"
            },
            @{
                op = "add"
                path = "/fields/System.Title"
                value = $testCase.Title
            },
            @{
                op = "add"
                path = "/fields/Microsoft.VSTS.TCM.Steps"
                value = $testCase.Steps
            },
            @{
                op = "add"
                path = "/fields/System.AreaPath"
                value = $project
            },
            @{
                op = "add"
                path = "/fields/System.IterationPath"
                value = "$project\Sprint 88"
            },
            @{
                op = "add"
                path = "/fields/Microsoft.VSTS.Common.Priority"
                value = $testCase.Priority
            },
            @{
                op = "add"
                path = "/fields/Safe-Trintech.Component"
                value = "Close and Compliance"
            },
            @{
                op = "add"
                path = "/fields/Safe-Trintech.ProductRelease"
                value = "Cadency Dallas"
            },
            @{
                op = "add"
                path = "/relations/-"
                value = @{
                    rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
                    url = "https://dev.azure.com/$organization/$project/_apis/wit/workItems/$storyId"
                    attributes = @{
                        comment = "Test case for user story $storyId"
                    }
                }
            }
        )
        
        $body = $workItemData | ConvertTo-Json -Depth 5
        $uri = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
        
        $response = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -Body $body
        
        $testCaseId = $response.id
        $createdTestCases += $testCaseId
        
        Write-Host "✅ Created Test Case ID: $testCaseId" -ForegroundColor Green
        
    } catch {
        Write-Host "❌ Failed to create test case: $_" -ForegroundColor Red
    }
}

# Add test cases to suite
if ($createdTestCases.Count -gt 0) {
    Write-Host "`n🎯 Adding $($createdTestCases.Count) test cases to Suite $suiteId..." -ForegroundColor Yellow
    
    foreach ($testCaseId in $createdTestCases) {
        try {
            Write-Host "Adding test case $testCaseId to suite..." -ForegroundColor Cyan
            
            $uri = "https://dev.azure.com/$organization/$project/_apis/test/Plans/$testPlanId/Suites/$suiteId/testcases/$testCaseId" + "?api-version=7.0"
            
            Invoke-RestMethod -Uri $uri -Method Post -Headers $headers
            
            Write-Host "✅ Added test case $testCaseId to suite $suiteId" -ForegroundColor Green
            
        } catch {
            Write-Host "❌ Failed to add test case $testCaseId to suite: $_" -ForegroundColor Red
        }
    }
    
    Write-Host "`n🎉 Upload completed successfully!" -ForegroundColor Green
    Write-Host "📊 Summary:" -ForegroundColor Cyan
    Write-Host "• Created $($createdTestCases.Count) test cases" -ForegroundColor White
    Write-Host "• Added to Test Plan: $testPlanId" -ForegroundColor White
    Write-Host "• Added to Test Suite: $suiteId" -ForegroundColor White
    Write-Host "• Test Case IDs: $($createdTestCases -join ', ')" -ForegroundColor White
    Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
    Write-Host "https://dev.azure.com/$organization/$project/_testPlans/execute?planId=$testPlanId&suiteId=$suiteId" -ForegroundColor Blue
    
} else {
    Write-Host "`n❌ No test cases were created successfully." -ForegroundColor Red
}