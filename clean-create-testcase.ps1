# Simple Test Case Creator for Story 189675
Write-Host "Creating Test Case: 189675 TC006: Verify Integration and API Functionality" -ForegroundColor Green

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

$jsonPayload = Get-Content "last-create-testcase.json" -Raw
$createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonPayload
    Write-Host "SUCCESS! Test Case Created!" -ForegroundColor Green
    Write-Host "Test Case ID: $($response.id)" -ForegroundColor Cyan
    Write-Host "Title: $($response.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "Direct Link: https://dev.azure.com/$org/$project/_workitems/edit/$($response.id)" -ForegroundColor Yellow
    
    # Also show the HTML link if available
    if ($response._links.html.href) {
        Write-Host "Web Link: $($response._links.html.href)" -ForegroundColor Magenta
    }
    
} catch {
    Write-Host "FAILED to create test case!" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        try {
            $streamReader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
            $errorResponse = $streamReader.ReadToEnd()
            Write-Host "Error Details: $errorResponse" -ForegroundColor Yellow
        } catch {
            Write-Host "Could not read error details" -ForegroundColor Gray
        }
    }
}
