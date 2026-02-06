# Real Test Case Upload Script for Story 182659
Write-Host "Starting REAL upload for Story 182659" -ForegroundColor Green

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project

Write-Host "Testing PAT token validity..." -ForegroundColor Yellow

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

try {
    $testUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/182659?api-version=7.0"
    $response = Invoke-RestMethod -Uri $testUri -Method GET -Headers $headers -ErrorAction Stop
    
    Write-Host "PAT token is valid!" -ForegroundColor Green
    Write-Host "Story Title: $($response.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "Story State: $($response.fields.'System.State')" -ForegroundColor Cyan
    
    Write-Host "Creating test cases via REST API..." -ForegroundColor Yellow
    
    $testCases = @(
        @{
            title = "182659 Verify totals columns alignment between T-Recs and Match Output"
            description = "Validate proper alignment of totals columns in reconciliation report"
        },
        @{
            title = "182659 Verify column headers consistency between T-Recs and Match Output sections"
            description = "Ensure column headers are properly aligned and consistent"
        },
        @{
            title = "182659 Verify totals calculations accuracy between T-Recs and Match Output"
            description = "Validate mathematical accuracy of totals calculations"
        },
        @{
            title = "182659 Verify visual alignment and formatting consistency across sections"
            description = "Test visual alignment across different screen resolutions"
        }
    )
    
    $createdTestCaseIds = @()
    
    foreach ($testCase in $testCases) {
        Write-Host "Creating: $($testCase.title.Substring(0, 60))..." -ForegroundColor Magenta
        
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
            
            $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonBody -ErrorAction Stop
            
            $testCaseId = $createResponse.id
            $createdTestCaseIds += $testCaseId
            
            Write-Host "Test case created: ID $testCaseId" -ForegroundColor Green
            
        } catch {
            Write-Host "Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
            
            if ($_.Exception.Response) {
                $responseStream = $_.Exception.Response.GetResponseStream()
                $reader = New-Object System.IO.StreamReader($responseStream)
                $responseText = $reader.ReadToEnd()
                Write-Host "Response details: $responseText" -ForegroundColor Gray
            }
        }
    }
    
    Write-Host "Upload completed!" -ForegroundColor Green
    Write-Host "Created test cases: $($createdTestCaseIds -join ', ')" -ForegroundColor Cyan
    Write-Host "Target suite: 186925 in Test Plan 178798" -ForegroundColor Cyan
    
    if ($createdTestCaseIds.Count -gt 0) {
        Write-Host "To add these to suite 186925, use Azure DevOps UI or add them manually" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "PAT token test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please verify the PAT token has proper permissions" -ForegroundColor Yellow
    Write-Host "- Work Items: Read and Write permissions required" -ForegroundColor White
    Write-Host "- Test Management: Read and Write permissions required" -ForegroundColor White
}
