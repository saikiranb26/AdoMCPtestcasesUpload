# Story 190619 Automation - Tested Working Pattern
Write-Host "Starting automation for Story 190619" -ForegroundColor Green

$StoryId = "190619"
$TestPlanId = $null
$TestSuiteId = $null

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project
if (-not $TestPlanId) { $TestPlanId = $ado.TestPlanId }
if (-not $TestSuiteId) { $TestSuiteId = $ado.SuiteId }

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

Write-Host "Creating Test Case 1..." -ForegroundColor Yellow

$testCase1Body = @(
    @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
    @{ op = "add"; path = "/fields/System.Title"; value = "$StoryId TC001: Verify User Creation in TDL Edinburgh Environment" },
    @{ op = "add"; path = "/fields/System.AreaPath"; value = "Cadency\Match" },
    @{ op = "add"; path = "/fields/System.IterationPath"; value = "Cadency\Sprint 91" },
    @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = 1 },
    @{ op = "add"; path = "/relations/-"; value = @{
        rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
        url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$StoryId"
    }}
) | ConvertTo-Json -Depth 10

try {
    $createUri1 = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"
    $response1 = Invoke-RestMethod -Uri $createUri1 -Method POST -Body $testCase1Body -Headers $headers
    $testCase1Id = $response1.id
    Write-Host "Test Case 1 created: ID $testCase1Id" -ForegroundColor Green
} catch {
    Write-Host "Failed to create Test Case 1: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host "Creating Test Case 2..." -ForegroundColor Yellow

$testCase2Body = @(
    @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
    @{ op = "add"; path = "/fields/System.Title"; value = "$StoryId TC002: Verify TDL Environment Configuration" },
    @{ op = "add"; path = "/fields/System.AreaPath"; value = "Cadency\Match" },
    @{ op = "add"; path = "/fields/System.IterationPath"; value = "Cadency\Sprint 91" },
    @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = 1 },
    @{ op = "add"; path = "/relations/-"; value = @{
        rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
        url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$StoryId"
    }}
) | ConvertTo-Json -Depth 10

try {
    $createUri2 = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"
    $response2 = Invoke-RestMethod -Uri $createUri2 -Method POST -Body $testCase2Body -Headers $headers
    $testCase2Id = $response2.id
    Write-Host "Test Case 2 created: ID $testCase2Id" -ForegroundColor Green
} catch {
    Write-Host "Failed to create Test Case 2: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "Creating Test Case 3..." -ForegroundColor Yellow

$testCase3Body = @(
    @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
    @{ op = "add"; path = "/fields/System.Title"; value = "$StoryId TC003: Verify User Creation with Module Restrictions" },
    @{ op = "add"; path = "/fields/System.AreaPath"; value = "Cadency\Match" },
    @{ op = "add"; path = "/fields/System.IterationPath"; value = "Cadency\Sprint 91" },
    @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = 2 },
    @{ op = "add"; path = "/relations/-"; value = @{
        rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
        url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$StoryId"
    }}
) | ConvertTo-Json -Depth 10

try {
    $createUri3 = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"
    $response3 = Invoke-RestMethod -Uri $createUri3 -Method POST -Body $testCase3Body -Headers $headers
    $testCase3Id = $response3.id
    Write-Host "Test Case 3 created: ID $testCase3Id" -ForegroundColor Green
} catch {
    Write-Host "Failed to create Test Case 3: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "Creating Test Case 4..." -ForegroundColor Yellow

$testCase4Body = @(
    @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" },
    @{ op = "add"; path = "/fields/System.Title"; value = "$StoryId TC004: Verify Error Handling and Config Issue Resolution" },
    @{ op = "add"; path = "/fields/System.AreaPath"; value = "Cadency\Match" },
    @{ op = "add"; path = "/fields/System.IterationPath"; value = "Cadency\Sprint 91" },
    @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = 1 },
    @{ op = "add"; path = "/relations/-"; value = @{
        rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
        url = "https://dev.azure.com/$org/$project/_apis/wit/workItems/$StoryId"
    }}
) | ConvertTo-Json -Depth 10

try {
    $createUri4 = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"
    $response4 = Invoke-RestMethod -Uri $createUri4 -Method POST -Body $testCase4Body -Headers $headers
    $testCase4Id = $response4.id
    Write-Host "Test Case 4 created: ID $testCase4Id" -ForegroundColor Green
} catch {
    Write-Host "Failed to create Test Case 4: $($_.Exception.Message)" -ForegroundColor Red
}

$createdIds = @()
if ($testCase1Id) { $createdIds += $testCase1Id }
if ($testCase2Id) { $createdIds += $testCase2Id }
if ($testCase3Id) { $createdIds += $testCase3Id }
if ($testCase4Id) { $createdIds += $testCase4Id }

Write-Host "Adding test cases to suite $TestSuiteId..." -ForegroundColor Yellow

foreach ($id in $createdIds) {
    try {
        $suiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/$TestPlanId/Suites/$TestSuiteId/TestCases/$id" + "?api-version=7.0"
        Invoke-RestMethod -Uri $suiteUri -Method POST -Headers $headers
        Write-Host "Added test case $id to suite" -ForegroundColor Green
    } catch {
        Write-Host "Warning: Could not add test case $id to suite" -ForegroundColor Yellow
    }
}

Write-Host "Automation Complete!" -ForegroundColor Green
Write-Host "Created Test Cases: $($createdIds -join ', ')" -ForegroundColor Cyan
Write-Host "Test Plan: $TestPlanId, Suite: $TestSuiteId" -ForegroundColor Cyan
