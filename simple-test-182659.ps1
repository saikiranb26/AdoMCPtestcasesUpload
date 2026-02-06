# Simple test case creation for Story 182659
$ErrorActionPreference = "Stop"

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$organization = $ado.Org
$project = $ado.Project
$pat = $ado.Pat
$storyId = "182659"

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$($pat)"))
$headers = @{
    'Authorization' = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

Write-Host "Creating test case for Story $storyId..." -ForegroundColor Yellow

$body = @(
    @{
        op = "add"
        path = "/fields/System.Title"
        value = "Test Reconciliation Report Totals Column Alignment - Headers"
    },
    @{
        op = "add"
        path = "/fields/System.WorkItemType"
        value = "Test Case"
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.TCM.Steps"
        value = "1. Open the reconciliation report feature in the application|The reconciliation report screen loads successfully`n2. Navigate to the Totals Columns section|The Totals Columns section is visible and accessible`n3. Examine the alignment of headers in the Totals columns|Headers should be properly aligned with their respective data columns"
    },
    @{
        op = "add"
        path = "/fields/System.AreaPath"
        value = $project
    },
    @{
        op = "add"
        path = "/fields/Microsoft.VSTS.Common.Priority"
        value = 2
    }
) | ConvertTo-Json -Depth 3

try {
    $uri = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/`$Test Case?api-version=7.1-preview.3"
    $response = Invoke-RestMethod -Uri $uri -Method POST -Body $body -Headers $headers
    
    $testCaseId = $response.id
    Write-Host "✓ Created test case ID: $testCaseId" -ForegroundColor Green
    
} catch {
    Write-Host "✗ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
}

Write-Host "Process completed!" -ForegroundColor Green
