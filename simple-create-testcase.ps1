# Simple Test Case Creator for Story 189675
Write-Host "🚀 Creating Test Case: 189675 TC006: Verify Integration and API Functionality" -ForegroundColor Green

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
    Write-Host "✅ SUCCESS! Test Case ID: $($response.id)" -ForegroundColor Green
    Write-Host "🔗 Link: https://dev.azure.com/$org/$project/_workitems/edit/$($response.id)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $streamReader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        $errorResponse = $streamReader.ReadToEnd()
        Write-Host "Details: $errorResponse" -ForegroundColor Yellow
    }
}
