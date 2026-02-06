# Test multiple token formats and provide debugging info
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$pat = $ado.Pat
$org = $ado.Org

Write-Host "PAT Token Information:" -ForegroundColor Yellow
Write-Host "  Length: $($pat.Length)"
Write-Host "  First 10 chars: $($pat.Substring(0, [Math]::Min(10, $pat.Length)))"
Write-Host "  Last 10 chars: $($pat.Substring([Math]::Max(0, $pat.Length - 10)))"

# Test different API endpoints
$endpoints = @(
    @{ Name = "Profile"; Uri = "https://app.vssps.visualstudio.com/_apis/profile/profiles/me?api-version=7.0" },
    @{ Name = "Organizations"; Uri = "https://app.vssps.visualstudio.com/_apis/accounts?api-version=7.0" },
    @{ Name = "Projects"; Uri = "https://dev.azure.com/$org/_apis/projects?api-version=7.0" }
)

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$pat"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

foreach ($endpoint in $endpoints) {
    Write-Host "`nTesting $($endpoint.Name)..." -ForegroundColor Cyan
    try {
        $response = Invoke-RestMethod -Uri $endpoint.Uri -Method GET -Headers $headers -ErrorAction Stop
        Write-Host "✅ Success!" -ForegroundColor Green
        if ($endpoint.Name -eq "Profile") {
            Write-Host "  User: $($response.displayName)"
        } elseif ($endpoint.Name -eq "Projects") {
            Write-Host "  Projects found: $($response.count)"
        }
    } catch {
        Write-Host "❌ Failed:" -ForegroundColor Red
        Write-Host "   Status: $($_.Exception.Response.StatusCode)"
        Write-Host "   Message: $($_.Exception.Message)"
    }
}
