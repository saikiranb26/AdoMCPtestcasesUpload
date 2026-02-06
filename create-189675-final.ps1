# Create Remaining Test Cases for Bug 189675
. ".\Load-ADO-Env.ps1"

$testCase4 = @{
    "System.Title" = "Verify All Users Filter Shows Complete User List - Edinburgh"
    "System.AreaPath" = "Cadency\Close and Compliance"  
    "Safe-Trintech.Component" = "Close and Compliance"
    "Safe-Trintech.ProductRelease" = "Cadency Edinburgh"
    "Safe-Trintech.Automation_Status" = "Not Automated"
    "Safe-Trintech.Estimatedmanualtestingtime" = "3"
    "Custom.MasterRegressionSuite" = "1"
    "Custom.PerformanceTest" = "0" 
    "Custom.NewPriority" = "Medium"
    "System.Description" = "Test case to verify All filter shows complete user list (843 total)."
}

$testCase5 = @{
    "System.Title" = "Verify User Status Display Consistency Across Filters - Edinburgh"
    "System.AreaPath" = "Cadency\Close and Compliance"
    "Safe-Trintech.Component" = "Close and Compliance"
    "Safe-Trintech.ProductRelease" = "Cadency Edinburgh" 
    "Safe-Trintech.Automation_Status" = "Not Automated"
    "Safe-Trintech.Estimatedmanualtestingtime" = "6"
    "Custom.MasterRegressionSuite" = "1"
    "Custom.PerformanceTest" = "0"
    "Custom.NewPriority" = "Medium"
    "System.Description" = "Test case to verify user status indicators are consistent across filters."
}

function Create-TestCase($testCaseFields) {
    $body = @()
    foreach ($field in $testCaseFields.Keys) {
        $body += @{
            op = "add"
            path = "/fields/$field"
            value = $testCaseFields[$field]
        }
    }
    
    $bodyJson = $body | ConvertTo-Json -Depth 10
    $uri = "https://trintech-coe.visualstudio.com/Cadency/_apis/wit/workitems/`$Test Case?api-version=7.1-preview.3"
    
    $headers = @{
        "Authorization" = "Basic " + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$env:ADO_PAT"))
        "Content-Type" = "application/json-patch+json"
    }
    
    try {
        $response = Invoke-RestMethod -Uri $uri -Method POST -Body $bodyJson -Headers $headers
        Write-Host "Created Test Case $($response.id)" -ForegroundColor Green
        return $response.id
    }
    catch {
        Write-Host "Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

Write-Host "Creating remaining test cases..."
$testCase4Id = Create-TestCase $testCase4
$testCase5Id = Create-TestCase $testCase5

Write-Host "Created Test Cases: 191323, 191324, 191325, $testCase4Id, $testCase5Id" -ForegroundColor Yellow