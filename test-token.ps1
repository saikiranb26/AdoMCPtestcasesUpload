# Test PAT token validity
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$pat = $ado.Pat
$org = $ado.Org
$project = $ado.Project

# Encode PAT for basic auth
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$pat"))

# Test connection by getting work item 182659
$uri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/182659?api-version=7.0"
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

try {
    Write-Host "Testing PAT token..."
    $response = Invoke-RestMethod -Uri $uri -Method GET -Headers $headers
    Write-Host "✅ Token is valid! Successfully retrieved work item:" -ForegroundColor Green
    Write-Host "   ID: $($response.id)"
    Write-Host "   Title: $($response.fields.'System.Title')"
    Write-Host "   State: $($response.fields.'System.State')"
} catch {
    Write-Host "❌ Token test failed:" -ForegroundColor Red
    Write-Host "   Status: $($_.Exception.Response.StatusCode)"
    Write-Host "   Error: $($_.Exception.Message)"
}
