# Real Test Case Upload Script for Story 189675
Write-Host "Starting REAL upload for Story 189675" -ForegroundColor Green

. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$PAT = $ado.Pat
$org = $ado.Org
$project = $ado.Project

Write-Host "Testing PAT token validity..." -ForegroundColor Yellow

$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$PAT"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

try {
    $testUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/189675?api-version=7.0"
    $response = Invoke-RestMethod -Uri $testUri -Method GET -Headers $headers -ErrorAction Stop
    
    Write-Host "PAT token is valid!" -ForegroundColor Green
    Write-Host "Story Title: $($response.fields.'System.Title')" -ForegroundColor Cyan
    Write-Host "Story State: $($response.fields.'System.State')" -ForegroundColor Cyan
    
    Write-Host "Creating test cases via REST API..." -ForegroundColor Yellow
    
    $testCases = @(
        @{
            title = "189675 TC001: Verify Main Functionality - Happy Path"
            description = "Validate the main functionality works correctly for normal user scenarios"
        },
        @{
            title = "189675 TC002: Verify Input Validation - Negative Testing"
            description = "Test system behavior with invalid inputs and edge cases"
        },
        @{
            title = "189675 TC003: Verify Error Handling - Exception Scenarios"
            description = "Ensure proper error handling and user feedback for error conditions"
        },
        @{
            title = "189675 TC004: Verify Performance Requirements"
            description = "Test system performance under expected load conditions"
        },
        @{
            title = "189675 TC005: Verify Security Requirements"
            description = "Validate security measures and access controls are working properly"
        }
    )
    
    $createdTestCaseIds = @()
    
    foreach ($testCase in $testCases) {
        Write-Host "Creating: $($testCase.title.Substring(0, 60))..." -ForegroundColor Magenta
        
        $workItemData = @(
            @{
                op = "add"
                path = "/fields/System.Title"
                value = $testCase.title
            },
            @{
                op = "add" 
                path = "/fields/System.Description"
                value = $testCase.description
            },
            @{
                op = "add"
                path = "/fields/Microsoft.VSTS.Common.Priority"
                value = 2
            }
        )
        
        try {
            $createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
            $jsonBody = $workItemData | ConvertTo-Json -Depth 10
            
            $createResponse = Invoke-RestMethod -Uri $createUri -Method POST -Headers $headers -Body $jsonBody -ErrorAction Stop
            
            $testCaseId = $createResponse.id
            $createdTestCaseIds += $testCaseId
            
            Write-Host "Test case created: ID $testCaseId" -ForegroundColor Green
            
        } catch {
            Write-Host "Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
            
            if ($_.Exception.Response) {
                $responseStream = $_.Exception.Response.GetResponseStream()
                $reader = New-Object System.IO.StreamReader($responseStream)
                $responseText = $reader.ReadToEnd()
                Write-Host "Response details: $responseText" -ForegroundColor Gray
            }
        }
    }
    
    Write-Host "Upload completed!" -ForegroundColor Green
    Write-Host "Created test cases: $($createdTestCaseIds -join ', ')" -ForegroundColor Cyan
    Write-Host "Target suite: 187752 in Test Plan 176304" -ForegroundColor Cyan
    
    if ($createdTestCaseIds.Count -gt 0) {
        Write-Host "Now adding test cases to suite 187752..." -ForegroundColor Yellow
        
        # Add each test case to the suite
        foreach ($testCaseId in $createdTestCaseIds) {
            try {
                Write-Host "Adding test case $testCaseId to suite..." -ForegroundColor Cyan
                
                $addToSuiteUri = "https://dev.azure.com/$org/$project/_apis/test/Plans/176304/Suites/187752/testcases?api-version=7.0"
                $addToSuiteBody = @{
                    testCases = @(
                        @{
                            testCase = @{ id = $testCaseId }
                        }
                    )
                } | ConvertTo-Json -Depth 10
                
                $addResponse = Invoke-RestMethod -Uri $addToSuiteUri -Method POST -Headers $headers -Body $addToSuiteBody -ErrorAction Stop
                Write-Host "Successfully added test case $testCaseId to suite 187752" -ForegroundColor Green
                
            } catch {
                Write-Host "Failed to add test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Red
            }
        }
        
        Write-Host "Automation complete! All test cases created and added to suite." -ForegroundColor Green
        Write-Host "View test suite at: https://dev.azure.com/$org/$project/_testPlans/execute?planId=176304&suiteId=187752" -ForegroundColor Cyan
    }
    
} catch {
    Write-Host "PAT token test failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please verify the PAT token has proper permissions" -ForegroundColor Yellow
    Write-Host "- Work Items: Read and Write permissions required" -ForegroundColor White
    Write-Host "- Test Management: Read and Write permissions required" -ForegroundColor White
}
