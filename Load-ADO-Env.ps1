# Load-ADO-Env.ps1
# Script to load Azure DevOps environment variables before starting VS Code

Write-Host "Loading Azure DevOps environment variables..." -ForegroundColor Green

# Load environment variables from .env file if it exists
if (Test-Path ".env") {
    Write-Host "Loading from .env file..." -ForegroundColor Yellow
    Get-Content .env | ForEach-Object {
        if ($_ -match '^([^#][^=]+)=(.*)$') {
            $name = $matches[1].Trim()
            $value = $matches[2].Trim().Trim('"').Trim("'")
            # Set for this process and the current user (Copilot Chat reads user env on launch)
            [System.Environment]::SetEnvironmentVariable($name, $value, "Process")
            [System.Environment]::SetEnvironmentVariable($name, $value, "User")
            Write-Host "Set $name" -ForegroundColor Cyan
        }
    }
} else {
    # Fallback to direct setting
    Write-Host "Setting environment variables directly..." -ForegroundColor Yellow
    $env:AZDO_ORG = "trintech-coe"
    $env:AZDO_PROJECT = "Cadency"
    # Provide AZDO_PAT via environment or .env file (do not hardcode)
    Write-Host "Set AZDO_ORG, AZDO_PROJECT, and AZDO_PAT" -ForegroundColor Cyan
}

# Verify the variables are set
Write-Host "`nEnvironment Variables:" -ForegroundColor Green
Write-Host "AZDO_ORG: $env:AZDO_ORG" -ForegroundColor White
Write-Host "AZDO_PROJECT: $env:AZDO_PROJECT" -ForegroundColor White
Write-Host "AZDO_PAT: $(if ($env:AZDO_PAT) { $env:AZDO_PAT.Substring(0,[Math]::Min(10,$env:AZDO_PAT.Length)) + '...' } else { 'NOT SET' })" -ForegroundColor White

Write-Host "`nStarting VS Code with environment loaded..." -ForegroundColor Green
code .
