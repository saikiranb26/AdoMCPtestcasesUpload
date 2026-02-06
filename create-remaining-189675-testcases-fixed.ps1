# Create Remaining Test Cases for Bug 189675 - No Approvals Required
# Using proven PowerShell REST API approach

# Load environment variables
. ".\Load-ADO-Env.ps1"

# Test Case 4: All Users Filter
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
    "System.Description" = "Test case to verify that selecting All filter displays complete user list (843 total)."
    "Microsoft.VSTS.TCM.Steps" = @"
<steps id="0" last="4">
    <step id="2" type="ActionStep">
        <parameterizedString isformatted="true">1. Navigate to Admin > Users page in Cadency Edinburgh</parameterizedString>
        <parameterizedString isformatted="true">Users page is displayed</parameterizedString>
        <description/>
    </step>
    <step id="3" type="ActionStep">
        <parameterizedString isformatted="true">2. Select All filter option</parameterizedString>
        <parameterizedString isformatted="true">All filter option is selected</parameterizedString>
        <description/>
    </step>
    <step id="4" type="ActionStep">
        <parameterizedString isformatted="true">3. Click Apply button</parameterizedString>
        <parameterizedString isformatted="true">Apply button is clicked</parameterizedString>
        <description/>
    </step>
    <step id="5" type="ValidationStep">
        <parameterizedString isformatted="true">4. Verify all users are displayed (843 total users)</parameterizedString>
        <parameterizedString isformatted="true">All users displayed showing complete list of 843 users</parameterizedString>
        <description/>
    </step>
</steps>
"@
}

# Test Case 5: User Status Consistency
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
    "System.Description" = "Test case to verify user status indicators are consistently displayed across filter options."
    "Microsoft.VSTS.TCM.Steps" = @"
<steps id="0" last="6">
    <step id="2" type="ActionStep">
        <parameterizedString isformatted="true">1. Navigate to Admin > Users page in Cadency Edinburgh</parameterizedString>
        <parameterizedString isformatted="true">Users page is displayed</parameterizedString>
        <description/>
    </step>
    <step id="3" type="ValidationStep">
        <parameterizedString isformatted="true">2. With Active filter, verify all users have Active status</parameterizedString>
        <parameterizedString isformatted="true">All users have Active status displayed</parameterizedString>
        <description/>
    </step>
    <step id="4" type="ActionStep">
        <parameterizedString isformatted="true">3. Switch to Inactive filter and click Apply</parameterizedString>
        <parameterizedString isformatted="true">Inactive filter is applied</parameterizedString>
        <description/>
    </step>
    <step id="5" type="ValidationStep">
        <parameterizedString isformatted="true">4. Verify all users have Inactive status</parameterizedString>
        <parameterizedString isformatted="true">All users have Inactive status displayed</parameterizedString>
        <description/>
    </step>
    <step id="6" type="ActionStep">
        <parameterizedString isformatted="true">5. Switch to All filter and click Apply</parameterizedString>
        <parameterizedString isformatted="true">All filter is applied</parameterizedString>
        <description/>
    </step>
    <step id="7" type="ValidationStep">
        <parameterizedString isformatted="true">6. Verify users have correct Active/Inactive status indicators</parameterizedString>
        <parameterizedString isformatted="true">User status indicators are accurate and consistent</parameterizedString>
        <description/>
    </step>
</steps>
"@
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
        Write-Host "✅ Created Test Case $($response.id): $($response.fields.'System.Title')" -ForegroundColor Green
        return $response.id
    }
    catch {
        Write-Host "❌ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

# Create remaining test cases
Write-Host "Creating remaining 2 test cases for Bug 189675..." -ForegroundColor Yellow

$testCase4Id = Create-TestCase $testCase4
$testCase5Id = Create-TestCase $testCase5

# Summary
Write-Host "`n📊 Bug 189675 Test Cases Created:" -ForegroundColor Cyan
Write-Host "✅ 191323: Verify Active Users Filter Shows Only Active Users on Initial Load - Edinburgh" -ForegroundColor Green
Write-Host "✅ 191324: Verify Apply Button Filters Active Users Correctly - Edinburgh" -ForegroundColor Green  
Write-Host "✅ 191325: Verify Inactive Users Filter Functionality - Edinburgh" -ForegroundColor Green
if ($testCase4Id) { Write-Host "✅ ${testCase4Id}: Verify All Users Filter Shows Complete User List - Edinburgh" -ForegroundColor Green }
if ($testCase5Id) { Write-Host "✅ ${testCase5Id}: Verify User Status Display Consistency Across Filters - Edinburgh" -ForegroundColor Green }

$allTestCases = @("191323", "191324", "191325")
if ($testCase4Id) { $allTestCases += $testCase4Id }
if ($testCase5Id) { $allTestCases += $testCase5Id }

Write-Host "`nReady to add to Test Plan 176304, Suite 187752" -ForegroundColor Yellow
$testCaseList = $allTestCases -join ','
Write-Host "Test Case IDs: $testCaseList" -ForegroundColor White