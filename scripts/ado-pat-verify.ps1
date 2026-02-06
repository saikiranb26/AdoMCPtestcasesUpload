# Azure DevOps PAT validation (Work Items + Test Management)

Write-Host "🔎 Validating Azure DevOps PAT scopes..." -ForegroundColor Cyan

$PAT = $env:AZDO_PAT
if (-not $PAT) { $PAT = $env:ADO_MCP_AUTH_TOKEN }
$org = $env:AZDO_ORG
$project = $env:AZDO_PROJECT

if (-not $PAT -or -not $org -or -not $project) {
    Write-Host "❌ Missing AZDO_PAT/ADO_MCP_AUTH_TOKEN or AZDO_ORG/AZDO_PROJECT in environment." -ForegroundColor Red
    Write-Host "   Run Load-ADO-Env.ps1 or set user environment variables, then restart VS Code." -ForegroundColor Yellow
    exit 1
}

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{ Authorization = "Basic $base64AuthInfo" }

try {
    $witUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems?`$top=1&api-version=7.0"
    Invoke-RestMethod -Uri $witUri -Method GET -Headers $headers -ErrorAction Stop | Out-Null
    Write-Host "✅ Work Items scope: OK" -ForegroundColor Green
} catch {
    Write-Host "❌ Work Items scope failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

try {
    $plansUri = "https://dev.azure.com/$org/$project/_apis/test/plans?`$top=1&api-version=7.0"
    Invoke-RestMethod -Uri $plansUri -Method GET -Headers $headers -ErrorAction Stop | Out-Null
    Write-Host "✅ Test Management scope: OK" -ForegroundColor Green
} catch {
    Write-Host "❌ Test Management scope failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "🎉 PAT validation passed." -ForegroundColor Green
