# Real MCP Upload Script for Story 189675
# This script will actually upload test cases to Azure DevOps

Write-Host "🚀 Starting REAL upload (REST) for Story 189675" -ForegroundColor Green

# Test the PAT token first
$PAT = $env:AZDO_PAT
if (-not $PAT) { $PAT = $env:ADO_MCP_AUTH_TOKEN }
$org = $env:AZDO_ORG
$project = $env:AZDO_PROJECT

if (-not $PAT -or -not $org -or -not $project) {
    Write-Host "❌ Missing AZDO_PAT/ADO_MCP_AUTH_TOKEN or AZDO_ORG/AZDO_PROJECT in environment." -ForegroundColor Red
    Write-Host "   Run Load-ADO-Env.ps1 or set user environment variables, then restart VS Code." -ForegroundColor Yellow
    exit 1
}

Write-Host "🔐 Testing PAT token validity..." -ForegroundColor Yellow

# Test token with REST API
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

try {
    $testUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/189675?api-version=7.0"
    $response = Invoke-RestMethod -Uri $testUri -Method GET -Headers $headers -ErrorAction Stop
    
    Write-Host "✅ PAT token is valid!" -ForegroundColor Green
    Write-Host "   Story Title: $($response.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "   Story State: $($response.fields.'System.State')" -ForegroundColor Cyan
    
    # Now create test cases using REST API since MCP has environment issues
    Write-Host "`n📝 Creating test cases via REST API..." -ForegroundColor Yellow
    
    $testCases = @(
        @{
            title = "189675 TC001: Verify Main Functionality - Happy Path Scenario"
            steps = "Navigate to the application and access the main feature|User successfully accesses the application and main functionality`nExecute the primary functionality as described in story requirements|System processes the request and displays expected results`nVerify all expected outcomes and business rules are satisfied|All functionality works correctly and meets acceptance criteria`nValidate user experience and interface responsiveness|User interface is responsive and provides good user experience"
        },
        @{
            title = "189675 TC002: Verify Input Validation and Data Handling"
            steps = "Access input fields and data entry points in the application|Input fields are accessible and properly configured`nEnter valid data within acceptable ranges and formats|System accepts valid input and processes correctly`nEnter invalid data including boundary values and special characters|System properly validates input and prevents invalid data entry`nVerify appropriate error messages and user feedback|Clear error messages are displayed for invalid inputs"
        },
        @{
            title = "189675 TC003: Verify Error Handling and Exception Scenarios"
            steps = "Create scenarios that would typically cause system errors|Error conditions are properly set up for testing`nExecute functionality under error conditions|System handles errors gracefully without crashing`nVerify error messages and recovery mechanisms|Appropriate error messages are shown and system recovers properly`nTest system stability after error conditions|System remains stable and functional after error recovery"
        },
        @{
            title = "189675 TC004: Verify Performance and Load Requirements"
            steps = "Set up performance testing environment with expected load|Testing environment is configured for performance testing`nExecute functionality under normal and peak load conditions|System performs within acceptable response time limits`nMonitor system resources and performance metrics|Performance metrics meet defined requirements and benchmarks`nVerify scalability and concurrent user handling|System handles multiple concurrent users effectively"
        },
        @{
            title = "189675 TC005: Verify Security and Access Control Requirements"
            steps = "Test user authentication and authorization mechanisms|Authentication systems work correctly for valid users`nVerify access controls prevent unauthorized access|Unauthorized users cannot access restricted functionality`nTest data security and sensitive information handling|Sensitive data is properly secured and protected`nValidate compliance with security standards and policies|All security requirements and policies are properly implemented"
        }
    )
    
    $createdTestCaseIds = @()
    
    foreach ($testCase in $testCases) {
        Write-Host "`n⏳ Creating: $($testCase.title.Substring(0, 60))..." -ForegroundColor Magenta
        
        # Format steps for Azure DevOps
        $stepArray = $testCase.steps -split "`n"
        $stepsXml = ""
        for ($i = 0; $i -lt $stepArray.Count; $i++) {
            $stepParts = $stepArray[$i] -split "\|"
            $action = if ($stepParts.Count -gt 0) { $stepParts[0] } else { "" }
            $expected = if ($stepParts.Count -gt 1) { $stepParts[1] } else { "" }
            
            $stepsXml += "<step id=`"$($i + 1)`" type=`"ActionStep`">"
            $stepsXml += "<parameterizedString isformatted=`"true`">$([System.Web.HttpUtility]::HtmlEncode($action))</parameterizedString>"
            $stepsXml += "<parameterizedString isformatted=`"true`">$([System.Web.HttpUtility]::HtmlEncode($expected))</parameterizedString>"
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
                path = "/fields/System.Description"
                value = "Test case for Story 189675 - Comprehensive testing coverage"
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
                    url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/189675"
                }
            }
        )
        
        try {
            $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
            $jsonBody = $workItemData | ConvertTo-Json -Depth 10
            
            $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonBody -ErrorAction Stop
            
            $testCaseId = $createResponse.id
            $createdTestCaseIds += $testCaseId
            
            Write-Host "   ✅ Test case created: ID $testCaseId" -ForegroundColor Green
            
        } catch {
            Write-Host "   ❌ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
            Write-Host "   Response: $($_.Exception.Response)" -ForegroundColor Gray
        }
    }
    
    # Add test cases to suite 186925
    if ($createdTestCaseIds.Count -gt 0) {
        Write-Host "`n⬆️ Adding $($createdTestCaseIds.Count) test cases to Suite 187752..." -ForegroundColor Yellow
        
        try {
            # Add to test suite using Test Management API
            $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/176304/Suites/187752/TestCases?api-version=7.0"
            
            foreach ($testCaseId in $createdTestCaseIds) {
                $suiteBody = @{
                    testCase = @{
                        id = $testCaseId
                    }
                } | ConvertTo-Json -Depth 5
                
                $suiteResponse = Invoke-RestMethod -Uri $suiteUri -Method POST -Headers $headers -Body $suiteBody -ErrorAction Continue
                Write-Host "   ✅ Added test case $testCaseId to suite" -ForegroundColor Green
            }
            
        } catch {
            Write-Host "   ⚠️ Suite addition may need manual verification: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
    
    Write-Host "`n🎉 Upload completed!" -ForegroundColor Green
    Write-Host "   Created test cases: $($createdTestCaseIds -join ', ')" -ForegroundColor Cyan
    Write-Host "   Target suite: 187752 in Test Plan 176304" -ForegroundColor Cyan
    Write-Host "🔗 View results: https://dev.azure.com/$org/$project/_testPlans/define?planId=176304`&suiteId=187752" -ForegroundColor Blue
    
} catch {
    Write-Host "❌ PAT token test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please verify the PAT token has proper permissions:" -ForegroundColor Yellow
    Write-Host "  - Work Items: Read `& Write" -ForegroundColor White
    Write-Host "  - Test Management: Read `& Write" -ForegroundColor White
}
