# Quick test case creation for Story 184374
# Create test cases manually using REST API calls

 . "$PSScriptRoot\scripts\ado-env.ps1"
 $ado = Assert-AdoEnv
 $token = $ado.Pat
$headers = @{
    'Authorization' = "Basic " + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$token"))
    'Content-Type' = 'application/json-patch+json'
}

Write-Host "🎯 Creating test cases for Story 184374 manually..." -ForegroundColor Green

# Test Case 1
$testCase1 = @(
    @{ op = "add"; path = "/fields/System.Title"; value = "184374 - Block access to URLs for users with no permission - legacy pages" }
    @{ op = "add"; path = "/fields/System.WorkItemType"; value = "Test Case" }
    @{ op = "add"; path = "/fields/System.AreaPath"; value = "Cadency\Close and Compliance" }
    @{ op = "add"; path = "/fields/System.IterationPath"; value = "Cadency\Sprint 88" }
    @{ op = "add"; path = "/fields/System.State"; value = "Design" }
    @{ op = "add"; path = "/fields/Microsoft.VSTS.Common.Priority"; value = 1 }
    @{ op = "add"; path = "/fields/Safe-Trintech.Component"; value = "Close" }
    @{ op = "add"; path = "/fields/Safe-Trintech.ProductRelease"; value = "Cadency Dallas" }
    @{ op = "add"; path = "/fields/System.Description"; value = "Verify that users without proper permissions are blocked from accessing legacy pages through direct URL navigation." }
) | ConvertTo-Json -Depth 5

try {
    Write-Host "Creating test case 1..." -ForegroundColor Yellow
    $result1 = Invoke-RestMethod -Uri "https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workitems/`$Test Case?api-version=6.0" -Method POST -Headers $headers -Body $testCase1
    Write-Host "✅ Created Test Case ID: $($result1.id)" -ForegroundColor Green
    
    # Now add it to the test suite
    Write-Host "Adding to Test Suite 186849..." -ForegroundColor Yellow
    Invoke-RestMethod -Uri "https://dev.azure.com/trintech-coe/Cadency/_apis/test/Plans/176304/Suites/186849/testcases/$($result1.id)?api-version=6.0" -Method POST -Headers $headers
    Write-Host "✅ Added to Test Suite 186849" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
}

Write-Host "🎉 Test case creation completed!" -ForegroundColor Green
