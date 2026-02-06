# Load environment variables
. ./Load-ADO-Env.ps1

# Get authentication header
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$($env:AZDO_PAT)"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    "Content-Type" = "application/json-patch+json"
}

$Organization = $env:AZDO_ORG
$Project = $env:AZDO_PROJECT
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$SuiteId = [int]$ado.SuiteId
$TestPlanId = [int]$ado.TestPlanId

Write-Host "Creating test cases for story 190619..." -ForegroundColor Green
Write-Host "Using Org: $Organization, Project: $Project" -ForegroundColor Yellow

# Array to store created test case IDs
$createdTestCases = @()

# Test Case 1
$jsonPayload1 = Get-Content -Path "testcase-190619-tc1.json" -Raw
$uri1 = "https://dev.azure.com/$Organization/$Project/_apis/wit/workitems/`$Test%20Case?api-version=7.0"

try {
    Write-Host "Creating Test Case 1 at URI: $uri1" -ForegroundColor Cyan
    $response1 = Invoke-RestMethod -Uri $uri1 -Method Post -Body $jsonPayload1 -Headers $headers
    $testCaseId1 = $response1.id
    Write-Host "Created Test Case 1 with ID: $testCaseId1" -ForegroundColor Yellow
    $createdTestCases += $testCaseId1
} catch {
    Write-Host "Error creating Test Case 1: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response | ConvertTo-Json -Depth 5)" -ForegroundColor Red
}

# Test Case 2
$jsonPayload2 = Get-Content -Path "testcase-190619-tc2.json" -Raw
$uri2 = "https://dev.azure.com/$Organization/$Project/_apis/wit/workitems/`$Test%20Case?api-version=7.0"

try {
    Write-Host "Creating Test Case 2 at URI: $uri2" -ForegroundColor Cyan
    $response2 = Invoke-RestMethod -Uri $uri2 -Method Post -Body $jsonPayload2 -Headers $headers
    $testCaseId2 = $response2.id
    Write-Host "Created Test Case 2 with ID: $testCaseId2" -ForegroundColor Yellow
    $createdTestCases += $testCaseId2
} catch {
    Write-Host "Error creating Test Case 2: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response | ConvertTo-Json -Depth 5)" -ForegroundColor Red
}

# Add test cases to suite if any were created
if ($createdTestCases.Count -gt 0) {
    Write-Host "Adding $($createdTestCases.Count) test cases to suite $SuiteId..." -ForegroundColor Green
    
    foreach ($testCaseId in $createdTestCases) {
        $addToSuiteUri = "https://dev.azure.com/$Organization/$Project/_apis/testplan/Plans/$TestPlanId/Suites/$SuiteId/TestCase/$testCaseId" + "?api-version=7.0"
        
        try {
            $addResponse = Invoke-RestMethod -Uri $addToSuiteUri -Method Post -Headers $headers
            Write-Host "Successfully added test case $testCaseId to suite $SuiteId" -ForegroundColor Green
        } catch {
            Write-Host "Error adding test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    Write-Host "`nAll operations completed! View your test cases at:" -ForegroundColor Blue
    Write-Host "https://dev.visualstudio.com/Cadency/_testPlans/define?planId=$TestPlanId" + "&suiteId=$SuiteId" -ForegroundColor Blue
} else {
    Write-Host "No test cases were created successfully." -ForegroundColor Red
}
