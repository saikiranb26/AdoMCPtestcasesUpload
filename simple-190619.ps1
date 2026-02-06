# Create Test Case for Story 190619
Write-Host "Creating Test Case for Story 190619" -ForegroundColor Green

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project
$TestPlanId = $ado.TestPlanId
$SuiteId = $ado.SuiteId

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

Write-Host "Creating Test Case..." -ForegroundColor Yellow

$jsonPayload = Get-Content "testcase-190619-1.json" -Raw
$createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"

try {
    $response = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonPayload
    $testCaseId = $response.id
    Write-Host "SUCCESS! Test Case ID: $testCaseId" -ForegroundColor Green
    Write-Host "Link: https://dev.azure.com/$org/$project/_workitems/edit/$testCaseId" -ForegroundColor Cyan
    
    Write-Host "Adding to Suite $SuiteId..." -ForegroundColor Yellow
    $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$SuiteId/TestCases/$testCaseId" + "?api-version=7.0"
    
    try {
        Invoke-RestMethod -Uri $suiteUri -Method POST -Headers $headers
        Write-Host "Added Test Case $testCaseId to Suite $SuiteId" -ForegroundColor Green
    }
    catch {
        Write-Host "Warning: Could not add to suite: $($_.Exception.Message)" -ForegroundColor Yellow
    }
    
} catch {
    Write-Host "Error creating test case: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $streamReader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        $errorResponse = $streamReader.ReadToEnd()
        Write-Host "Details: $errorResponse" -ForegroundColor Yellow
    }
}

Write-Host "Test Case Creation Complete!" -ForegroundColor Green
