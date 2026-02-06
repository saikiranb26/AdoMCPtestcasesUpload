# Create Test Case 1 for Story 190619
Write-Host "🚀 Creating Test Case 1: 190619 Verify User Creation in TDL Edinburgh Environment" -ForegroundColor Green

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project
$TestPlanId = $ado.TestPlanId
$SuiteId = $ado.SuiteId
if (-not $TestPlanId -or -not $SuiteId) { throw "Missing AZDO_TESTPLAN_ID or AZDO_SUITE_ID" }

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

Write-Host "📝 Creating Test Case 1..." -ForegroundColor Yellow

# Create Test Case 1
$jsonPayload1 = Get-Content "testcase-190619-1.json" -Raw
$createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response1 = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonPayload1
    $testCaseId1 = $response1.id
    Write-Host "✅ SUCCESS! Test Case 1 ID: $testCaseId1" -ForegroundColor Green
    Write-Host "🔗 Link: https://dev.azure.com/$org/$project/_workitems/edit/$testCaseId1" -ForegroundColor Cyan
    
    # Add test case to suite
    Write-Host "📋 Adding Test Case $testCaseId1 to Suite $SuiteId..." -ForegroundColor Yellow
    $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$SuiteId/TestCases/$testCaseId1" + "?api-version=7.0"
    
    try {
        Invoke-RestMethod -Uri $suiteUri -Method POST -Headers $headers
        Write-Host "✅ Added Test Case $testCaseId1 to Suite $SuiteId" -ForegroundColor Green
    }
    catch {
        Write-Host "⚠️ Warning: Could not add to suite: $($_.Exception.Message)" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "❌ Error creating test case: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $streamReader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        $errorResponse = $streamReader.ReadToEnd()
        Write-Host "Details: $errorResponse" -ForegroundColor Yellow
    }
}

Write-Host "`n🎉 Test Case Creation Complete!" -ForegroundColor Green
