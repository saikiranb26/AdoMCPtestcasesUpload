# Fixed Test Case Creation for Story 190619 - Using External JSON Files
Write-Host "🚀 Creating Test Cases for Story 190619 - Using Working Pattern" -ForegroundColor Green

# Configuration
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

$createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"

Write-Host "✅ Setup complete. Creating test cases..." -ForegroundColor Green

$createdTestCases = @()

# Create Test Case 1
Write-Host "`n📝 Creating Test Case 1..." -ForegroundColor Yellow
try {
    $jsonPayload1 = Get-Content "testcase-190619-tc1.json" -Raw
    $response1 = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonPayload1
    $testCaseId1 = $response1.id
    $createdTestCases += $testCaseId1
    Write-Host "✅ Test Case 1 created: ID $testCaseId1" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create Test Case 1: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorDetails = $reader.ReadToEnd()
        Write-Host "   Error Details: $errorDetails" -ForegroundColor Yellow
    }
}

# Create Test Case 2
Write-Host "`n📝 Creating Test Case 2..." -ForegroundColor Yellow
try {
    $jsonPayload2 = Get-Content "testcase-190619-tc2.json" -Raw
    $response2 = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonPayload2
    $testCaseId2 = $response2.id
    $createdTestCases += $testCaseId2
    Write-Host "✅ Test Case 2 created: ID $testCaseId2" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create Test Case 2: $($_.Exception.Message)" -ForegroundColor Red
}

# Add test cases to suite
if ($createdTestCases.Count -gt 0) {
    Write-Host "`n📋 Adding test cases to Suite $SuiteId..." -ForegroundColor Yellow
    
    foreach ($testCaseId in $createdTestCases) {
        try {
            $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$SuiteId/TestCases/$testCaseId" + "?api-version=7.0"
            Invoke-RestMethod -Uri $suiteUri -Method POST -Headers $headers
            Write-Host "✅ Added Test Case $testCaseId to Suite $SuiteId" -ForegroundColor Green
        } catch {
            Write-Host "⚠️ Warning: Could not add Test Case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Yellow
        }
    }
}

Write-Host "`n🎉 Test Case Creation Complete!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: 190619" -ForegroundColor White  
Write-Host "   Test Plan ID: $TestPlanId" -ForegroundColor White
Write-Host "   Suite ID: $SuiteId" -ForegroundColor White
Write-Host "   Created Test Cases: $($createdTestCases.Count)" -ForegroundColor White
Write-Host "   Test Case IDs: $($createdTestCases -join ', ')" -ForegroundColor White

if ($createdTestCases.Count -gt 0) {
    Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
    Write-Host "   https://trintech-coe.visualstudio.com/Cadency/_testPlans/define?planId=$TestPlanId&suiteId=$SuiteId" -ForegroundColor Blue
}
