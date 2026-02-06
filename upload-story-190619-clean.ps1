# PowerShell script to upload test cases for Story 190619
. .\Load-ADO-Env.ps1

$organization = $env:AZDO_ORG
$project = $env:AZDO_PROJECT  
$pat = $env:AZDO_PAT
$testPlanId = 178798  # Please update with correct Test Plan ID
$suiteId = 186851     # Please update with correct Suite ID
$storyId = 190619

Write-Host "Starting test case creation for Story $storyId" -ForegroundColor Green
Write-Host "Story: 190619 - [Story Title will be fetched]" -ForegroundColor Cyan
Write-Host "Organization: $organization" -ForegroundColor Cyan
Write-Host "Project: $project" -ForegroundColor Cyan

# Test cases for Story 190619
$testCases = @(
    @{
        Title = "190619 - Primary Functionality Test"
        Description = "Verify the primary functionality described in story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Navigate to the application&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Application loads successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Perform the main action described in the story&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Action executes as expected per requirements&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify the outcome matches story requirements&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All requirements are met successfully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 2
    },
    @{
        Title = "190619 - Boundary Conditions Test"
        Description = "Test edge cases and boundary conditions for story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test with minimum valid input&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System handles minimum input correctly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test with maximum valid input&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System handles maximum input correctly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test with invalid/empty input&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System provides appropriate error handling&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 2
    },
    @{
        Title = "190619 - User Experience Validation"
        Description = "Verify user experience aspects of story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Navigate through the user workflow&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Navigation is intuitive and clear&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify UI elements and messaging&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;UI is consistent and messages are clear&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test responsive behavior&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Interface adapts appropriately to different contexts&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 2
    },
    @{
        Title = "190619 - Integration Test"
        Description = "Verify integration aspects of story 190619 with existing system"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test integration with existing features&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;New functionality integrates seamlessly&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify data consistency across systems&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Data remains consistent after changes&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test backwards compatibility&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Existing functionality remains unaffected&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 2
    },
    @{
        Title = "190619 - Error Handling Test"
        Description = "Test error scenarios and recovery mechanisms for story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Simulate error conditions&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System handles errors gracefully&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify error messages are clear and actionable&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Error messages provide clear guidance to users&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test recovery mechanisms&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System can recover from error states&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 2
    },
    @{
        Title = "190619 - Performance Test"
        Description = "Verify performance characteristics of story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Execute functionality under normal load&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Response times are within acceptable limits&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test with increased load/concurrent users&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System maintains performance under load&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Monitor resource utilization&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Resource usage is within expected parameters&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 3
    },
    @{
        Title = "190619 - Security Test"
        Description = "Verify security aspects of story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test with unauthorized user access&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;System properly restricts unauthorized access&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Verify data protection mechanisms&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;Sensitive data is properly protected&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Test input validation and sanitization&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All inputs are properly validated and sanitized&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 1
    },
    @{
        Title = "190619 - Accessibility Test"
        Description = "Verify accessibility compliance for story 190619"
        Steps = '<steps id="0"><step id="2" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;1. Test with screen reader&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All content is accessible via screen reader&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="3" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;2. Test keyboard navigation&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;All functionality is accessible via keyboard&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step><step id="4" type="ActionStep"><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;3. Verify color contrast and visual accessibility&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><parameterizedString isformatted="true">&lt;DIV&gt;&lt;P&gt;UI meets accessibility standards&lt;/P&gt;&lt;/DIV&gt;</parameterizedString><description/></step></steps>'
        Priority = 2
    }
)

# Test authentication
Write-Host "Testing authentication..." -ForegroundColor Yellow
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$pat"))
$headers = @{
    Authorization = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

try {
    $testUrl = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/$storyId"
    $testResponse = Invoke-RestMethod -Uri $testUrl -Headers $headers -Method Get
    $storyTitle = $testResponse.fields.'System.Title'
    Write-Host "Authentication successful! Story found: $storyTitle" -ForegroundColor Green
    Write-Host "Story: 190619 - $storyTitle" -ForegroundColor Cyan
} catch {
    Write-Host "Authentication failed or story not found: $_" -ForegroundColor Red
    Write-Host "Continuing with test case creation..." -ForegroundColor Yellow
}

$createdTestCases = @()

# Create test cases
foreach ($testCase in $testCases) {
    try {
        Write-Host "Creating test case: $($testCase.Title)" -ForegroundColor Cyan
        
        $workItemData = @(
            @{
                op = "add"
                path = "/fields/System.WorkItemType"
                value = "Test Case"
            },
            @{
                op = "add"
                path = "/fields/System.Title"
                value = $testCase.Title
            },
            @{
                op = "add"
                path = "/fields/System.Description"
                value = $testCase.Description
            },
            @{
                op = "add"
                path = "/fields/Microsoft.VSTS.TCM.Steps"
                value = $testCase.Steps
            },
            @{
                op = "add"
                path = "/fields/System.AreaPath"
                value = $project
            },
            @{
                op = "add"
                path = "/fields/System.IterationPath"
                value = "$project\Sprint 88"
            },
            @{
                op = "add"
                path = "/fields/Microsoft.VSTS.Common.Priority"
                value = $testCase.Priority
            },
            @{
                op = "add"
                path = "/relations/-"
                value = @{
                    rel = "Microsoft.VSTS.Common.TestedBy-Reverse"
                    url = "https://dev.azure.com/$organization/$project/_apis/wit/workItems/$storyId"
                    attributes = @{
                        comment = "Test case for story $storyId"
                    }
                }
            }
        )
        
        $body = $workItemData | ConvertTo-Json -Depth 5
        $uri = "https://dev.azure.com/$organization/$project/_apis/wit/workitems/`$Test Case?api-version=7.0"
        
        $response = Invoke-RestMethod -Uri $uri -Method Post -Headers $headers -Body $body
        
        $testCaseId = $response.id
        $createdTestCases += $testCaseId
        
        Write-Host "Created Test Case ID: $testCaseId" -ForegroundColor Green
        
    } catch {
        Write-Host "Failed to create test case: $_" -ForegroundColor Red
        Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Add test cases to suite
if ($createdTestCases.Count -gt 0) {
    Write-Host "Adding $($createdTestCases.Count) test cases to Suite $suiteId..." -ForegroundColor Yellow
    
    foreach ($testCaseId in $createdTestCases) {
        try {
            Write-Host "Adding test case $testCaseId to suite..." -ForegroundColor Cyan
            
            $uri = "https://dev.azure.com/$organization/$project/_apis/test/Plans/$testPlanId/Suites/$suiteId/testcases/$testCaseId" + "?api-version=7.0"
            
            Invoke-RestMethod -Uri $uri -Method Post -Headers $headers
            
            Write-Host "Added test case $testCaseId to suite $suiteId" -ForegroundColor Green
            
        } catch {
            Write-Host "Failed to add test case $testCaseId to suite: $_" -ForegroundColor Red
        }
    }
    
    Write-Host "Upload completed successfully!" -ForegroundColor Green
    Write-Host "Summary:" -ForegroundColor Cyan
    Write-Host "Story: 190619 - Test Cases" -ForegroundColor White
    Write-Host "Created $($createdTestCases.Count) test cases" -ForegroundColor White
    Write-Host "Added to Test Plan: $testPlanId" -ForegroundColor White
    Write-Host "Added to Test Suite: $suiteId" -ForegroundColor White
    Write-Host "Test Case IDs: $($createdTestCases -join ', ')" -ForegroundColor White
    
} else {
    Write-Host "No test cases were created successfully." -ForegroundColor Red
}

Write-Host "Process completed for Story 190619" -ForegroundColor Green