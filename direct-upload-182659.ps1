# Direct upload for Story 182659 test cases
$ErrorActionPreference = "Stop"

# Configuration
. "$PSScriptRoot\scripts\ado-env.ps1"
$ado = Assert-AdoEnv
$organization = $ado.Org
$project = $ado.Project
$pat = $ado.Pat
$planId = "178798"
$suiteId = "186925"
$storyId = "182659"

# Create headers for API calls
$base64AuthInfo = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes(":$($pat)"))
$headers = @{
    'Authorization' = "Basic $base64AuthInfo"
    'Content-Type' = 'application/json'
}

# Test case definitions
$testCases = @(
    @{
        title = "Test Reconciliation Report Totals Column Alignment - Headers"
        steps = @"
1. Open the reconciliation report feature in the application|The reconciliation report screen loads successfully
2. Navigate to the Totals Columns section|The Totals Columns section is visible and accessible
3. Examine the alignment of headers in the Totals columns|Headers should be properly aligned with their respective data columns
4. Compare T-Recs totals header alignment with Match Output header alignment|Both header alignments should be consistent and properly positioned
5. Check for any visual misalignment or spacing issues|No visual misalignment or spacing issues should be present
"@
    },
    @{
        title = "Test T-Recs vs Match Output Data Alignment"
        steps = @"
1. Generate a reconciliation report with sample data|Report generates successfully with test data
2. Locate the T-Recs totals column data|T-Recs column data is visible and populated
3. Locate the Match Output totals column data|Match Output column data is visible and populated
4. Compare the vertical alignment of data in both columns|Data should be aligned horizontally across both columns
5. Verify numerical values are properly positioned|All numerical values should be right-aligned or consistently formatted
6. Identify any offset or misalignment issues|Document any alignment discrepancies found
"@
    },
    @{
        title = "Test Totals Columns Width and Spacing"
        steps = @"
1. Open the reconciliation report in the application|Application loads the reconciliation report successfully
2. Navigate to the totals section of the report|Totals section is visible and accessible
3. Measure the column widths for T-Recs and Match Output|Column widths should be consistent and appropriate for data display
4. Check spacing between columns|Spacing should be uniform and not cause overlap
5. Test with different data volumes (small and large numbers)|Column widths should accommodate various data sizes appropriately
6. Verify column borders and separators are aligned|All visual separators should be properly aligned
"@
    },
    @{
        title = "Test Cross-browser Totals Column Alignment Consistency"
        steps = @"
1. Open the reconciliation report in Chrome browser|Report loads correctly in Chrome
2. Navigate to totals columns and document alignment|Take screenshot of totals alignment in Chrome
3. Open the same report in Edge browser|Report loads correctly in Edge
4. Compare totals column alignment between browsers|Alignment should be consistent across browsers
5. Test in Firefox browser if available|Report should maintain consistent alignment
6. Document any browser-specific alignment issues|Create list of any inconsistencies found across browsers
"@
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
            value = $testCase.steps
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
        $response = Invoke-RestMethod -Uri $uri -Method POST -Body $body -Headers $headers
        
        $testCaseId = $response.id
        $createdTestCaseIds += $testCaseId
        Write-Host "✓ Created test case ID: $testCaseId" -ForegroundColor Green
        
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
        Invoke-RestMethod -Uri $linkUri -Method PATCH -Body $linkBody -Headers $headers
        Write-Host "✓ Linked to story $storyId" -ForegroundColor Green
        
    } catch {
        Write-Host "✗ Failed to create test case: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds 1
}

# Add test cases to suite
if ($createdTestCaseIds.Count -gt 0) {
    Write-Host "`nAdding test cases to suite $suiteId..." -ForegroundColor Yellow
    
    foreach ($testCaseId in $createdTestCaseIds) {
        try {
            $suiteBody = @(
                @{
                    pointAssignments = @(
                        @{
                            configurationId = 1
                        }
                    )
                    workItem = @{
                        id = $testCaseId
                    }
                }
            ) | ConvertTo-Json -Depth 3

            $suiteUri = "https://dev.azure.com/$organization/$project/_apis/testplan/Plans/$planId/Suites/$suiteId/TestCase/$testCaseId" + "?api-version=7.1-preview.3"
            Invoke-RestMethod -Uri $suiteUri -Method POST -Body $suiteBody -Headers $headers
            Write-Host "✓ Added test case $testCaseId to suite $suiteId" -ForegroundColor Green
            
        } catch {
            Write-Host "✗ Failed to add test case $testCaseId to suite: $($_.Exception.Message)" -ForegroundColor Red
        }
        
        Start-Sleep -Seconds 1
    }
}

Write-Host "`n🎉 Upload process completed!" -ForegroundColor Green
Write-Host "Created test case IDs: $($createdTestCaseIds -join ', ')" -ForegroundColor Cyan
Write-Host "Added to Test Plan: $planId, Suite: $suiteId" -ForegroundColor Cyan
