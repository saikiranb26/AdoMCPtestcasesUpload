# PowerShell script to upload test cases for Story 182659
# Test Plan ID: 178798, Suite ID: 186925

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting test case upload for Story 182659..." -ForegroundColor Green
Write-Host "📋 Story: Check Reconciliation Report — Totals Columns Alignment Mismatches" -ForegroundColor Cyan
Write-Host "🎯 Target: Test Plan 178798, Suite 186925" -ForegroundColor Cyan

# Ensure environment is configured for the upload script
. "$PSScriptRoot\scripts\ado-env.ps1"
[void](Assert-AdoEnv)

Write-Host "`n🔗 Environment configured, running upload script..." -ForegroundColor Yellow

try {
    # Run the TypeScript upload script
    npx tsx upload-testcases-182659.ts
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ Test cases uploaded successfully!" -ForegroundColor Green
        Write-Host "📊 Summary:" -ForegroundColor Cyan
        Write-Host "• Story 182659: Check Reconciliation Report Alignment" -ForegroundColor White
        Write-Host "• Test Plan: 178798" -ForegroundColor White
        Write-Host "• Suite: 186925" -ForegroundColor White
        Write-Host "• Component: Match (reconciliation)" -ForegroundColor White
        Write-Host "• Focus: T-Recs vs Match Output alignment issues" -ForegroundColor White
        
        Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Yellow
        Write-Host "https://dev.azure.com/trintech-coe/Cadency/_testPlans/execute?planId=178798`&suiteId=186925" -ForegroundColor Blue
    } else {
        Write-Host "`n❌ Upload failed with exit code: $LASTEXITCODE" -ForegroundColor Red
    }
} catch {
    Write-Host "`n❌ Error during upload: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n📋 Test cases created for reconciliation alignment issues:" -ForegroundColor Yellow
Write-Host "1. Verify totals columns alignment between T-Recs and Match Output" -ForegroundColor White
Write-Host "2. Verify column headers consistency between T-Recs and Match Output" -ForegroundColor White  
Write-Host "3. Verify totals calculations accuracy between T-Recs and Match Output" -ForegroundColor White
Write-Host "4. Verify report layout displays correctly without alignment issues" -ForegroundColor White
