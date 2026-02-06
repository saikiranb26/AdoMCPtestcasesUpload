# Direct upload for Story 190619 test cases
$ErrorActionPreference = "Stop"

# Configuration - Using the exact same pattern as working-upload-182659.ps1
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
$headers = @{
    'Authorization' = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

# Test case definitions based on Story 190619 requirements
$testCases = @(
    @{
        title = "190619 TC001: Verify User Creation in TDL Environment Works Without Certification Module Errors"
        steps = @'
1. Log into TDL as system administrator|Successfully logged in as system administrator
2. Click sys admin drop down and select admin|Navigated to users window successfully
3. Click New and enter required user criteria (username, email, role)|User criteria form displays and accepts input without validation errors
4. Click Next to proceed to module selection|Next button works without any errors or connection issues to Certification module
5. Complete user creation process|User is created successfully without "Not able to connect to Certification module" error
'@
    },
    @{
        title = "190619 TC002: Verify User Creation with Close Module Only in TDL Environment"
        steps = @'
1. Log into TDL as system administrator|Successfully logged in as system administrator
2. Navigate to user management and click New user|New user creation form displays properly
3. Fill in required user details and proceed through steps|Form accepts user details without validation errors
4. Verify only Close and Trecs Match module options are available|Only Close and Trecs Match modules are present, Certification module is not available
5. Select Close module permissions and complete user creation|User created successfully with Close module access only
6. Verify user can login and access Close module|New user can login and access Close functionality without errors
'@
    },
    @{
        title = "190619 TC003: Verify User Creation with Trecs Match Module Only in TDL Environment"
        steps = @'
1. Log into TDL as system administrator|Successfully logged in as system administrator
2. Navigate to user management and click New user|New user creation form displays properly
3. Fill in required user details and proceed through steps|Form accepts user details without validation errors
4. Select Trecs Match module permissions for the user|Trecs Match module permissions are assigned successfully
5. Uncheck Disable Match Permissions checkbox if needed|Match permissions are enabled for the user
6. Complete user creation and save|User created successfully with Trecs Match module access
7. Verify user can login and access Trecs Data Library|New user can login and land on Trecs Data Library Transactions search window
'@
    },
    @{
        title = "190619 TC004: Verify User Creation with Both Close and Trecs Match Modules in TDL Environment"
        steps = @'
1. Log into TDL as system administrator|Successfully logged in as system administrator
2. Navigate to user management and click New user|New user creation form displays properly
3. Fill in required user details and proceed through steps|Form accepts user details without validation errors
4. Verify both Close and Trecs Match module options are available|Both Close and Trecs Match modules are present for selection
5. Select both Close and Trecs Match module permissions|Both modules are assigned to the user successfully
6. Complete user creation and login with new credentials|User can login successfully and is prompted to change initial password
7. Verify user has access to both Close and Trecs Match functionalities|User can access both Close and Trecs Data Library features without errors
'@
    },
    @{
        title = "190619 TC005: Verify TDL Environment Configuration Handles Missing Certification Module Gracefully"
        steps = @'
1. Log into TDL as system administrator|Successfully logged in as system administrator
2. Navigate to user management and click New user|New user creation form displays properly
3. Fill in required user details and proceed to module selection|Form accepts input and navigates to module selection
4. Attempt to proceed through user creation steps|System should handle the absence of Certification module gracefully
5. Verify no Certification module connection errors occur|No "Not able to connect to Certification module" error is displayed
6. Complete user creation if successful|User creation process completes successfully in TDL environment
'@
    }
)

Write-Host "Creating test cases for Story $storyId..." -ForegroundColor Yellow

$createdTestCaseIds = @()

# Create each test case using the exact same API pattern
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
            value = $testCase.steps
        },
        @{
            op = "add"
            path = "/fields/System.AreaPath"
            value = "Cadency\Match"
        },
        @{
            op = "add"
            path = "/fields/System.IterationPath"
            value = "Cadency\Sprint 91"
        },
        @{
            op = "add"
            path = "/fields/Microsoft.VSTS.Common.Priority"
            value = 1
        }
    ) | ConvertTo-Json -Depth 3

    try {
        $uri = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/`$Test Case?api-version=7.1-preview.3"
        $response = Invoke-RestMethod -Uri $uri -Method POST -Body $body -Headers $headers
        
        $testCaseId = $response.id
        $createdTestCaseIds += $testCaseId
        Write-Host "✓ Created test case ID: $testCaseId" -ForegroundColor Green
        
        # Link to story using exact same pattern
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
        Invoke-RestMethod -Uri $linkUri -Method PATCH -Body $linkBody -Headers $headers
        Write-Host "✓ Linked to story $storyId" -ForegroundColor Green
        
    } catch {
        Write-Host "✗ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds 1
}

# Add test cases to suite using exact same pattern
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
            Invoke-RestMethod -Uri $suiteUri -Method POST -Body $suiteBody -Headers $headers
            Write-Host "✓ Added test case $testCaseId to suite $suiteId" -ForegroundColor Green
            
        } catch {
            Write-Host "✗ Failed to add test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        Start-Sleep -Seconds 1
    }
}

Write-Host "🎉 Upload process completed!" -ForegroundColor Green
Write-Host "Created test case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor Cyan
Write-Host "Added to Test Plan: $planId, Suite: $suiteId" -ForegroundColor Cyan
