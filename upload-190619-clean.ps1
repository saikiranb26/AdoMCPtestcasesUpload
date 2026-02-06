# Direct upload for Story 190619 test cases
$ErrorActionPreference = "Stop"

# Configuration
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv -RequirePlanAndSuite
$organization = $ado.Org
$project = $ado.Project
$pat = $ado.Pat
$planId = $ado.TestPlanId
$suiteId = $ado.SuiteId
$storyId = "190619"

# Create headers for API calls
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$($pat)"))
$headersJson = @{
    'Authorization' = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}
$headersPatch = @{
    'Authorization' = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json-patch+json'
}

function Convert-StepsToXml {
    param([string]$stepsText)

    $lines = $stepsText -split "`n" | Where-Object { $_ -and $_.Trim().Length -gt 0 }
    $stepCount = $lines.Count
    $xml = "<steps id=`"0`" last=`"$stepCount`">"
    $id = 1

    foreach ($line in $lines) {
        $parts = $line -split "\|", 2
        $action = $parts[0].Trim()
        $expected = if ($parts.Count -gt 1) { $parts[1].Trim() } else { "Step should complete successfully" }

        $action = [System.Security.SecurityElement]::Escape($action)
        $expected = [System.Security.SecurityElement]::Escape($expected)

        $xml += "<step id=`"$id`" type=`"ActionStep`">"
        $xml += "<parameterizedString isformatted=`"true`">$action</parameterizedString>"
        $xml += "<parameterizedString isformatted=`"true`">$expected</parameterizedString>"
        $xml += "<description/>"
        $xml += "</step>"
        $id++
    }

    $xml += "</steps>"
    return $xml
}

# Test case definitions
$testCases = @(
    @{
        title = "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors"
        steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Click sys admin drop down and select admin|Navigated to users window successfully`n3. Click New and enter required user criteria|User criteria form displays and accepts input without validation errors`n4. Click Next to proceed to module selection|Next button works without any errors or connection issues to Certification module`n5. Complete user creation process|User is created successfully without connection errors"
    },
    @{
        title = "190619 TC002: Verify User Creation with Close Module Only in TDL Environment"
        steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Verify only Close and Trecs Match module options are available|Only Close and Trecs Match modules are present`n5. Select Close module permissions and complete user creation|User created successfully with Close module access only`n6. Verify user can login and access Close module|New user can login and access Close functionality without errors"
    },
    @{
        title = "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment"
        steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Select Trecs Match module permissions for the user|Trecs Match module permissions are assigned successfully`n5. Complete user creation and save|User created successfully with Trecs Match module access`n6. Verify user can login and access Trecs Data Library|New user can login and access Trecs Data Library"
    },
    @{
        title = "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules"
        steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed through steps|Form accepts user details without validation errors`n4. Verify both Close and Trecs Match module options are available|Both Close and Trecs Match modules are present for selection`n5. Select both Close and Trecs Match module permissions|Both modules are assigned to the user successfully`n6. Complete user creation and login with new credentials|User can login successfully and access both modules"
    },
    @{
        title = "190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module"
        steps = "1. Log into TDL as system administrator|Successfully logged in as system administrator`n2. Navigate to user management and click New user|New user creation form displays properly`n3. Fill in required user details and proceed to module selection|Form accepts input and navigates to module selection`n4. Attempt to proceed through user creation steps|System should handle the absence of Certification module gracefully`n5. Verify no connection errors occur|No connection errors are displayed`n6. Complete user creation successfully|User creation process completes in TDL environment"
    }
)

Write-Host "Creating test cases for Story $storyId..." -ForegroundColor Yellow

$createdTestCaseIds = @()

# Create each test case
foreach ($testCase in $testCases) {
    Write-Host "Creating test case: $($testCase.title)" -ForegroundColor Cyan
    
    $body = @(
        @{
            op = "add"
            path = "/fields/System.Title"
            value = $testCase.title
        },
        @{
            op = "add"
            path = "/fields/System.WorkItemType"
            value = "Test Case"
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.TCM.Steps"
            value = (Convert-StepsToXml $testCase.steps)
        },
        @{
            op = "add"
            path = "/fields/System.AreaPath"
            value = $project
        },
        @{
            op = "add"
            path = "/fields/System.IterationPath"
            value = $project
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.Common.Priority"
            value = 2
        }
    ) | ConvertTo-Json -Depth 3

    try {
        $uri = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/`$Test Case?api-version=7.1-preview.3"
        $response = Invoke-RestMethod -Uri $uri -Method POST -Body $body -Headers $headersPatch
        
        $testCaseId = $response.id
        $createdTestCaseIds += $testCaseId
        Write-Host "Created test case ID: $testCaseId" -ForegroundColor Green
        
        # Link to story
        $linkBody = @(
            @{
                op = "add"
                path = "/relations/-"
                value = @{
                    rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
                    url = "https://dev.azure.com/$organization/$project/_apis/wit/workItems/$storyId"
                }
            }
        ) | ConvertTo-Json -Depth 3

        $linkUri = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/$testCaseId?api-version=7.1-preview.3"
        Invoke-RestMethod -Uri $linkUri -Method PATCH -Body $linkBody -Headers $headersPatch
        Write-Host "Linked to story $storyId" -ForegroundColor Green
        
    } catch {
        Write-Host "Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            $responseStream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($responseStream)
            $responseBody = $reader.ReadToEnd()
            Write-Host "Response body: $responseBody" -ForegroundColor Red
        }
    }
    
    Start-Sleep -Seconds 1
}

# Add test cases to suite
if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "Adding test cases to suite $suiteId..." -ForegroundColor Yellow
    
    foreach ($testCaseId in $createdTestCaseIds) {
        try {
            $suiteBody = @{
                pointAssignments = @(
                    @{
                        configurationId = 1
                    }
                )
                workItem = @{
                    id = $testCaseId
                }
            } | ConvertTo-Json -Depth 3

            $suiteUri = "https://dev.azure.com/$organization/$project/_apis/testplan/Plans/$planId/Suites/$suiteId/TestCase/$testCaseId" + "?api-version=7.1-preview.3"
            Invoke-RestMethod -Uri $suiteUri -Method POST -Body $suiteBody -Headers $headersJson
            Write-Host "Added test case $testCaseId to suite $suiteId" -ForegroundColor Green
            
        } catch {
            Write-Host "Failed to add test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        Start-Sleep -Seconds 1
    }
}

Write-Host "Upload process completed!" -ForegroundColor Green
Write-Host "Created test case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor Cyan
Write-Host "Added to Test Plan: $planId, Suite: $suiteId" -ForegroundColor Cyan
