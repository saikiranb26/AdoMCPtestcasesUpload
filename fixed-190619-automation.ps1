# Fixed Test Case Creation for Story 190619 - Using Working JSON Format
Write-Host "🚀 Creating Test Cases for Story 190619 - Fixed Version" -ForegroundColor Green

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

Write-Host "✅ Authentication configured" -ForegroundColor Green

# Test Case 1 - Using the exact working format
Write-Host "`n📝 Creating Test Case 1..." -ForegroundColor Yellow

$testCase1Json = @"
[
    {
        "path": "/fields/System.Title",
        "op": "add",
        "value": "190619 TC001: Verify User Creation in TDL Edinburgh Environment"
    },
    {
        "path": "/fields/System.Description",
        "op": "add",
        "value": "Test case for Story 190619 - Verify that new users can be created successfully in TDL Edinburgh environment without deploy/config errors"
    },
    {
        "path": "/fields/Microsoft.VSTS.TCM.Steps",
        "op": "add",
        "value": "<steps id=\"0\" last=\"5\"><step id=\"1\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Navigate to the TDL Edinburgh environment user management interface</parameterizedString><parameterizedString isformatted=\"true\">User management interface loads successfully and is accessible</parameterizedString><description/></step><step id=\"2\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Click on Create New User button or option</parameterizedString><parameterizedString isformatted=\"true\">New user creation form is displayed without any errors</parameterizedString><description/></step><step id=\"3\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Fill in required user details (username, email, role, etc.)</parameterizedString><parameterizedString isformatted=\"true\">Form fields accept the input without validation errors</parameterizedString><description/></step><step id=\"4\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Submit the user creation request</parameterizedString><parameterizedString isformatted=\"true\">User is created successfully without any deploy/config errors and confirmation message is displayed</parameterizedString><description/></step><step id=\"5\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Verify the new user appears in the user list</parameterizedString><parameterizedString isformatted=\"true\">New user is visible in the user management list with correct details</parameterizedString><description/></step></steps>"
    },
    {
        "path": "/fields/Microsoft.VSTS.Common.Priority",
        "op": "add",
        "value": 1
    },
    {
        "path": "/fields/System.AreaPath",
        "op": "add",
        "value": "Cadency\\Match"
    },
    {
        "path": "/fields/System.IterationPath",
        "op": "add",
        "value": "Cadency\\Sprint 91"
    },
    {
        "path": "/relations/-",
        "op": "add",
        "value": {
            "rel": "Microsoft.VSTS.Common.TestedBy-Reverse",
            "url": "https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workItems/190619"
        }
    }
]
"@

$createUri = "https://dev.azure.com/$org/$project/_apis/wit/workitems/" + '$Test Case' + "?api-version=7.0"

try {
    $response1 = Invoke-RestMethod -Uri $createUri -Method POST -Body $testCase1Json -Headers $headers
    $testCaseId1 = $response1.id
    Write-Host "✅ Test Case 1 created: ID $testCaseId1" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create Test Case 1: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorDetails = $reader.ReadToEnd()
        Write-Host "Details: $errorDetails" -ForegroundColor Yellow
    }
    exit 1
}

# Test Case 2
Write-Host "`n📝 Creating Test Case 2..." -ForegroundColor Yellow

$testCase2Json = @"
[
    {
        "path": "/fields/System.Title",
        "op": "add",
        "value": "190619 TC002: Verify TDL Environment Configuration for User Management"
    },
    {
        "path": "/fields/System.Description",
        "op": "add",
        "value": "Test case for Story 190619 - Verify that TDL Edinburgh environment is properly configured with only Close and Trecs modules"
    },
    {
        "path": "/fields/Microsoft.VSTS.TCM.Steps",
        "op": "add",
        "value": "<steps id=\"0\" last=\"5\"><step id=\"1\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Log into TDL Edinburgh environment as administrator</parameterizedString><parameterizedString isformatted=\"true\">Successfully logged in with admin privileges without config errors</parameterizedString><description/></step><step id=\"2\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Verify that Close module is properly configured and available</parameterizedString><parameterizedString isformatted=\"true\">Close module is active and properly configured for new users</parameterizedString><description/></step><step id=\"3\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Verify that Trecs (Match) module is properly configured and available</parameterizedString><parameterizedString isformatted=\"true\">Trecs (Match) module is active and properly configured for new users</parameterizedString><description/></step><step id=\"4\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Confirm that Certification module is not present as per TDL specs</parameterizedString><parameterizedString isformatted=\"true\">Certification module is not available in the environment as expected</parameterizedString><description/></step><step id=\"5\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Check system logs for any deploy/configuration errors</parameterizedString><parameterizedString isformatted=\"true\">No deployment or configuration errors present in system logs</parameterizedString><description/></step></steps>"
    },
    {
        "path": "/fields/Microsoft.VSTS.Common.Priority",
        "op": "add",
        "value": 1
    },
    {
        "path": "/fields/System.AreaPath",
        "op": "add",
        "value": "Cadency\\Match"
    },
    {
        "path": "/fields/System.IterationPath",
        "op": "add",
        "value": "Cadency\\Sprint 91"
    },
    {
        "path": "/relations/-",
        "op": "add",
        "value": {
            "rel": "Microsoft.VSTS.Common.TestedBy-Reverse",
            "url": "https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workItems/190619"
        }
    }
]
"@

try {
    $response2 = Invoke-RestMethod -Uri $createUri -Method POST -Body $testCase2Json -Headers $headers
    $testCaseId2 = $response2.id
    Write-Host "✅ Test Case 2 created: ID $testCaseId2" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create Test Case 2: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Case 3
Write-Host "`n📝 Creating Test Case 3..." -ForegroundColor Yellow

$testCase3Json = @"
[
    {
        "path": "/fields/System.Title",
        "op": "add",
        "value": "190619 TC003: Verify User Creation with Close and Trecs Modules Only"
    },
    {
        "path": "/fields/System.Description",
        "op": "add",
        "value": "Test case for Story 190619 - Verify user creation works with only Close and Trecs modules available"
    },
    {
        "path": "/fields/Microsoft.VSTS.TCM.Steps",
        "op": "add",
        "value": "<steps id=\"0\" last=\"5\"><step id=\"1\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Access the TDL Edinburgh environment user creation form</parameterizedString><parameterizedString isformatted=\"true\">User creation form loads with available module options</parameterizedString><description/></step><step id=\"2\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Create a new user and assign Close module permissions</parameterizedString><parameterizedString isformatted=\"true\">User is created with Close module access successfully without errors</parameterizedString><description/></step><step id=\"3\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Create a new user and assign Trecs (Match) module permissions</parameterizedString><parameterizedString isformatted=\"true\">User is created with Trecs (Match) module access successfully without errors</parameterizedString><description/></step><step id=\"4\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Verify that only Close and Trecs (Match) modules are available for assignment</parameterizedString><parameterizedString isformatted=\"true\">Only Close and Trecs (Match) options are present, Certification is not available</parameterizedString><description/></step><step id=\"5\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Test user login with assigned module permissions</parameterizedString><parameterizedString isformatted=\"true\">Created users can login and access their assigned modules without config issues</parameterizedString><description/></step></steps>"
    },
    {
        "path": "/fields/Microsoft.VSTS.Common.Priority",
        "op": "add",
        "value": 2
    },
    {
        "path": "/fields/System.AreaPath",
        "op": "add",
        "value": "Cadency\\Match"
    },
    {
        "path": "/fields/System.IterationPath",
        "op": "add",
        "value": "Cadency\\Sprint 91"
    },
    {
        "path": "/relations/-",
        "op": "add",
        "value": {
            "rel": "Microsoft.VSTS.Common.TestedBy-Reverse",
            "url": "https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workItems/190619"
        }
    }
]
"@

try {
    $response3 = Invoke-RestMethod -Uri $createUri -Method POST -Body $testCase3Json -Headers $headers
    $testCaseId3 = $response3.id
    Write-Host "✅ Test Case 3 created: ID $testCaseId3" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create Test Case 3: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Case 4
Write-Host "`n📝 Creating Test Case 4..." -ForegroundColor Yellow

$testCase4Json = @"
[
    {
        "path": "/fields/System.Title",
        "op": "add",
        "value": "190619 TC004: Verify Error Handling and Config Issue Resolution"
    },
    {
        "path": "/fields/System.Description",
        "op": "add",
        "value": "Test case for Story 190619 - Verify proper error handling during config issues and resolution"
    },
    {
        "path": "/fields/Microsoft.VSTS.TCM.Steps",
        "op": "add",
        "value": "<steps id=\"0\" last=\"5\"><step id=\"1\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Attempt user creation during potential deployment config issues</parameterizedString><parameterizedString isformatted=\"true\">System handles deployment config issues gracefully with appropriate error messages</parameterizedString><description/></step><step id=\"2\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Verify system provides clear error messages for any config issues</parameterizedString><parameterizedString isformatted=\"true\">Error messages clearly indicate the nature of deploy/config problems</parameterizedString><description/></step><step id=\"3\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Test user creation retry after resolving any config issues</parameterizedString><parameterizedString isformatted=\"true\">User creation succeeds after deployment/configuration issues are resolved</parameterizedString><description/></step><step id=\"4\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Verify system stability during config issue resolution</parameterizedString><parameterizedString isformatted=\"true\">System remains stable and other functions continue working during config fixes</parameterizedString><description/></step><step id=\"5\" type=\"ActionStep\"><parameterizedString isformatted=\"true\">Confirm all created users function properly after config resolution</parameterizedString><parameterizedString isformatted=\"true\">Previously created and new users all function correctly after config fixes</parameterizedString><description/></step></steps>"
    },
    {
        "path": "/fields/Microsoft.VSTS.Common.Priority",
        "op": "add",
        "value": 1
    },
    {
        "path": "/fields/System.AreaPath",
        "op": "add",
        "value": "Cadency\\Match"
    },
    {
        "path": "/fields/System.IterationPath",
        "op": "add",
        "value": "Cadency\\Sprint 91"
    },
    {
        "path": "/relations/-",
        "op": "add",
        "value": {
            "rel": "Microsoft.VSTS.Common.TestedBy-Reverse",
            "url": "https://dev.azure.com/trintech-coe/Cadency/_apis/wit/workItems/190619"
        }
    }
]
"@

try {
    $response4 = Invoke-RestMethod -Uri $createUri -Method POST -Body $testCase4Json -Headers $headers
    $testCaseId4 = $response4.id
    Write-Host "✅ Test Case 4 created: ID $testCaseId4" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create Test Case 4: $($_.Exception.Message)" -ForegroundColor Red
}

# Collect created test case IDs
$createdTestCases = @()
if ($testCaseId1) { $createdTestCases += $testCaseId1 }
if ($testCaseId2) { $createdTestCases += $testCaseId2 }
if ($testCaseId3) { $createdTestCases += $testCaseId3 }
if ($testCaseId4) { $createdTestCases += $testCaseId4 }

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
} else {
    Write-Host "❌ No test cases were created successfully" -ForegroundColor Red
    exit 1
}

Write-Host "`n🎉 Automation Complete!" -ForegroundColor Green
Write-Host "📊 Summary:" -ForegroundColor Cyan
Write-Host "   Story ID: 190619" -ForegroundColor White
Write-Host "   Test Plan ID: $TestPlanId" -ForegroundColor White
Write-Host "   Suite ID: $SuiteId" -ForegroundColor White
Write-Host "   Created Test Cases: $($createdTestCases.Count)" -ForegroundColor White
Write-Host "   Test Case IDs: $($createdTestCases -join ', ')" -ForegroundColor White

Write-Host "`n🔗 View in Azure DevOps:" -ForegroundColor Cyan
$viewUrl = "https://trintech-coe.visualstudio.com/Cadency/_testPlans/define?planId=$TestPlanId&suiteId=$SuiteId"
Write-Host "   $viewUrl" -ForegroundColor Blue
