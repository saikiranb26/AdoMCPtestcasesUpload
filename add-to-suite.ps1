$headers = @{
    'Authorization' = "Basic $([Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$env:AZDO_PAT")))"
    'Content-Type' = 'application/json'
}

$org = 'trintech-coe'
$project = 'Cadency'
$testPlanId = 178798
$suiteId = 186125
$testCaseIds = @(186140, 186141, 186142, 186143)

Write-Host " Adding test cases to Suite 186125..." -ForegroundColor Green
Write-Host "Test Cases: $($testCaseIds -join ', ')"
Write-Host ""

foreach ($testCaseId in $testCaseIds) {
    try {
        Write-Host " Adding test case $testCaseId..." -ForegroundColor Yellow
        
        # Add test case to suite using REST API
        $url = "https://dev.azure.com/$org/$project/_apis/test/Plans/$testPlanId/Suites/$suiteId/testcases/$testCaseId" + "?api-version=6.0"
        
        $response = Invoke-RestMethod -Uri $url -Headers $headers -Method Post
        
        Write-Host " Successfully added test case $testCaseId to suite" -ForegroundColor Green
        
    } catch {
        Write-Host " Failed to add test case $testCaseId : $($_.Exception.Message)" -ForegroundColor Red
        
        # Try alternative approach - add via test suite entry
        try {
            Write-Host " Trying alternative method for $testCaseId..." -ForegroundColor Yellow
            
            $addUrl = "https://dev.azure.com/$org/$project/_apis/test/Plans/$testPlanId/Suites/$suiteId/testcases" + "?api-version=6.0"
            $body = @"
[
    {
        "workItem": {
            "id": $testCaseId
        }
    }
]
"@
            
            $addResponse = Invoke-RestMethod -Uri $addUrl -Headers $headers -Method Post -Body $body
            Write-Host " Successfully added test case $testCaseId via alternative method" -ForegroundColor Green
            
        } catch {
            Write-Host " Alternative method also failed for $testCaseId : $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host " SUITE ADDITION COMPLETE!" -ForegroundColor Green
Write-Host " Check your suite: https://dev.azure.com/trintech-coe/Cadency/_testPlans/execute?planId=178798&suiteId=186125" -ForegroundColor Cyan
Write-Host ""
Write-Host "If test cases still don't appear, manually add these IDs to Suite 186125:" -ForegroundColor Yellow
Write-Host "Test Case IDs: $($testCaseIds -join ', ')" -ForegroundColor White
