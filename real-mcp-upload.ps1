# Real MCP Upload Script for Story 182659
# This script will actually upload test cases to Azure DevOps

Write-Host "🚀 Starting REAL upload (REST) for Story 182659" -ForegroundColor Green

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
    $testUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/182659?api-version=7.0"
    $response = Invoke-RestMethod -Uri $testUri -Method GET -Headers $headers -ErrorAction Stop
    
    Write-Host "✅ PAT token is valid!" -ForegroundColor Green
    Write-Host "   Story Title: $($response.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "   Story State: $($response.fields.'System.State')" -ForegroundColor Cyan
    
    # Now create test cases using REST API since MCP has environment issues
    Write-Host "`n📝 Creating test cases via REST API..." -ForegroundColor Yellow
    
    $testCases = @(
        @{
            title = "182659 Verify totals columns alignment between T-Recs and Match Output"
            steps = "Login to Cadency application and navigate to Check Reconciliation Report|User successfully accesses Check Reconciliation Report page`nGenerate reconciliation report for Truist with T-Recs and Match Output data|Report displays both T-Recs and Match Output sections with data`nVerify totals columns in T-Recs section are properly aligned|T-Recs totals columns display with correct alignment and formatting`nVerify totals columns in Match Output section align with T-Recs columns|Match Output totals columns are properly aligned with corresponding T-Recs columns"
        },
        @{
            title = "182659 Verify column headers consistency between T-Recs and Match Output sections"
            steps = "Access Check Reconciliation Report and generate report with Truist data|Report is generated successfully with T-Recs and Match Output data`nExamine column headers in T-Recs section for proper labeling|T-Recs section displays clear and properly labeled column headers`nExamine column headers in Match Output section for consistency|Match Output section headers match and align with T-Recs headers`nVerify no missing or misaligned headers between sections|All headers are present and properly aligned with no mismatches"
        },
        @{
            title = "182659 Verify totals calculations accuracy between T-Recs and Match Output"
            steps = "Generate reconciliation report with known transaction data|Report displays with calculated totals in both sections`nVerify mathematical accuracy of T-Recs totals calculation|T-Recs totals match expected calculations based on transaction data`nVerify mathematical accuracy of Match Output totals calculation|Match Output totals match expected calculations and business rules`nCompare totals between T-Recs and Match Output for consistency|Totals show appropriate differences based on reconciliation logic"
        },
        @{
            title = "182659 Verify visual alignment and formatting consistency across sections"
            steps = "Open Check Reconciliation Report with substantial data set|Report loads with multiple transactions showing alignment issues`nInspect visual alignment of totals columns across different screen resolutions|Columns maintain proper alignment regardless of screen size`nVerify consistent formatting (fonts, colors, spacing) between sections|Both T-Recs and Match Output sections use consistent formatting standards`nTest scrolling behavior to ensure alignment is maintained|Column alignment remains consistent during horizontal and vertical scrolling"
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
                value = "Test case for Story 182659 - Check Reconciliation Report alignment issues"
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
                    url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/182659"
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
        Write-Host "`n⬆️ Adding $($createdTestCaseIds.Count) test cases to Suite 186925..." -ForegroundColor Yellow
        
        try {
            # Add to test suite using Test Management API
            $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/178798/Suites/186925/TestCases?api-version=7.0"
            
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
    Write-Host "   Target suite: 186925 in Test Plan 178798" -ForegroundColor Cyan
    Write-Host "🔗 View results: https://dev.azure.com/$org/$project/_testPlans/define?planId=178798`&suiteId=186925" -ForegroundColor Blue
    
} catch {
    Write-Host "❌ PAT token test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please verify the PAT token has proper permissions:" -ForegroundColor Yellow
    Write-Host "  - Work Items: Read `& Write" -ForegroundColor White
    Write-Host "  - Test Management: Read `& Write" -ForegroundColor White
}
